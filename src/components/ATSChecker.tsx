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
    
    // Simulate API call
    setTimeout(() => {
      setResults({
        score: 85,
        keywords: {
          matched: 12,
          missing: 3,
          suggestions: ["React", "TypeScript", "Node.js"]
        },
        formatting: {
          score: 92,
          issues: ["Consider using bullet points", "Reduce font size variations"]
        },
        sections: {
          score: 78,
          missing: ["Skills section could be more prominent"]
        }
      });
      setIsAnalyzing(false);
      toast({
        title: "Analysis complete!",
        description: "Your resume has been successfully analyzed.",
      });
    }, 3000);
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
                        <div className={`text-6xl font-bold mb-4 ${getScoreColor(results.score)}`}>
                          {results.score}%
                        </div>
                        <Progress value={results.score} className="mb-4" />
                        <p className="text-muted-foreground">
                          {results.score >= 80 
                            ? "Excellent! Your resume is well-optimized."
                            : results.score >= 60
                            ? "Good, but there's room for improvement."
                            : "Needs significant optimization."
                          }
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Detailed Analysis */}
                  <Card className="card-elevated animate-slide-up">
                    <CardHeader>
                      <CardTitle>Detailed Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Keywords */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">Keywords Match</h4>
                          <span className={`font-bold ${getScoreColor((results.keywords.matched / (results.keywords.matched + results.keywords.missing)) * 100)}`}>
                            {results.keywords.matched}/{results.keywords.matched + results.keywords.missing}
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-success" />
                            <span className="text-sm">Matched {results.keywords.matched} keywords</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <AlertCircle className="h-4 w-4 text-warning" />
                            <span className="text-sm">Missing: {results.keywords.suggestions.join(", ")}</span>
                          </div>
                        </div>
                      </div>

                      {/* Formatting */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">Format Score</h4>
                          <span className={`font-bold ${getScoreColor(results.formatting.score)}`}>
                            {results.formatting.score}%
                          </span>
                        </div>
                        <div className="space-y-1">
                          {results.formatting.issues.map((issue: string, index: number) => (
                            <div key={index} className="flex items-center space-x-2">
                              <AlertCircle className="h-4 w-4 text-warning" />
                              <span className="text-sm">{issue}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Sections */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">Content Structure</h4>
                          <span className={`font-bold ${getScoreColor(results.sections.score)}`}>
                            {results.sections.score}%
                          </span>
                        </div>
                        <div className="space-y-1">
                          {results.sections.missing.map((item: string, index: number) => (
                            <div key={index} className="flex items-center space-x-2">
                              <AlertCircle className="h-4 w-4 text-warning" />
                              <span className="text-sm">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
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