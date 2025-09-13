import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ATSChecker = () => {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      toast({
        title: "Resume uploaded successfully",
        description: "Your PDF resume is ready for analysis.",
      });
    } else {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file only.",
        variant: "destructive",
      });
    }
  };

  const analyzeResume = async () => {
  if (!file || !jobDescription.trim()) {
    toast({
      title: "Missing information",
      description: "Please upload a resume and provide job description.",
      variant: "destructive",
    });
    return;
  }

  setIsAnalyzing(true);
  setResults(null);

  try {
    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", jobDescription);

    const response = await fetch("http://localhost:5000/resume/evaluate_resume", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Failed to analyze resume");
    }

    const data = await response.json();
    setResults(data);

    toast({
      title: "Analysis complete!",
      description: "Your resume has been successfully analyzed.",
    });
  } catch (err: any) {
    toast({
      title: "Analysis failed",
      description: err.message || "An error occurred during analysis.",
      variant: "destructive",
    });
  } finally {
    setIsAnalyzing(false);
  }
};

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl font-bold mb-4">
              ATS Resume
              <span className="text-gradient"> Score Checker</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Optimize your resume to pass through Applicant Tracking Systems
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <div className="space-y-6">
              {/* File Upload */}
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Upload className="h-5 w-5" />
                    <span>Upload Resume</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-lg font-medium mb-2">
                        {file ? file.name : "Upload your resume"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        PDF files only, up to 10MB
                      </p>
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Job Description */}
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle>Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <Label htmlFor="job-description">
                    Paste the job description you're applying for
                  </Label>
                  <Textarea
                    id="job-description"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the complete job description here..."
                    className="min-h-[200px] mt-2"
                  />
                </CardContent>
              </Card>

              {/* Analyze Button */}
              <Button 
                onClick={analyzeResume}
                disabled={isAnalyzing}
                className="w-full btn-gradient py-6 text-lg animate-bounce-in"
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Analyze Resume
                  </>
                )}
              </Button>
            </div>

            {/* Results Section */}
<div className="space-y-6">
  {results ? (
    <>
      {/* Overall Score */}
      <Card className="card-elevated animate-fade-in">
        <CardHeader>
          <CardTitle>Overall ATS Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className={`text-6xl font-bold mb-4 ${getScoreColor(Number(results.ats_score))}`}>
              {Number(results.ats_score).toFixed(2)}%
            </div>
            <Progress value={Number(results.ats_score)} className="mb-4" />
            <p className="text-muted-foreground">
              {Number(results.ats_score) >= 80 
                ? "Excellent! Your resume is well-optimized."
                : Number(results.ats_score) >= 60
                ? "Good, but there's room for improvement."
                : "Needs significant optimization."
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      <Card className="card-elevated animate-slide-up">
        <CardHeader>
          <CardTitle>ATS Score Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Grammar Score</span>
              <span className={`font-bold ${getScoreColor(Number(results["ats-score-breakdown"]?.["grammar-score"] || 0))}`}>
                {Number(results["ats-score-breakdown"]?.["grammar-score"] || 0).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">Keyword Score</span>
              <span className={`font-bold ${getScoreColor(Number(results["ats-score-breakdown"]?.["keyword-score"]) * 100)}`}>
                {(Number(results["ats-score-breakdown"]?.["keyword-score"] || 0) * 100).toFixed(1)}%

              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">Layout Score</span>
              <span className={`font-bold ${getScoreColor(Number(results["ats-score-breakdown"]?.["layout-score"] || 0))}`}>
                {Number(results["ats-score-breakdown"]?.["layout-score"] || 0).toFixed(1)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suggestions */}
      <Card className="card-elevated animate-slide-up">
        <CardHeader>
          <CardTitle>Suggestions & Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc list-inside space-y-2 text-left">
            {Array.isArray(results.suggestions) && results.suggestions.map((suggestion: string, idx: number) => (
              <li key={idx} className="text-muted-foreground">{suggestion}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  ) : (
    <Card className="card-elevated animate-fade-in">
      <CardContent className="py-16 text-center">
        <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
        <p className="text-muted-foreground">
          Upload your resume and job description to get started
        </p>
      </CardContent>
    </Card>
  )}
</div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ATSChecker;