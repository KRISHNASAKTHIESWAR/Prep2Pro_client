import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, Play, Pause, RotateCcw, Clock, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AIInterview = () => {
  const [isInterviewActive, setIsInterviewActive] = useState(false);
  const [interviewConfig, setInterviewConfig] = useState({
    domain: "",
    experience: "",
    position: "",
    resumeFile: null as File | null
  });
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionCount, setQuestionCount] = useState(0);
  const [interviewTime, setInterviewTime] = useState(0);
  const [chatHistory, setChatHistory] = useState<Array<{type: 'question' | 'answer', content: string, timestamp: string}>>([]);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setInterviewConfig(prev => ({ ...prev, resumeFile: file }));
      toast({
        title: "Resume uploaded",
        description: "Your resume will be used for context-based questions.",
      });
    }
  };

  const startInterview = () => {
    if (!interviewConfig.domain || !interviewConfig.experience || !interviewConfig.position) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsInterviewActive(true);
    setQuestionCount(1);
    setCurrentQuestion("Tell me about yourself and what interests you about this position.");
    setChatHistory([{
      type: 'question',
      content: "Tell me about yourself and what interests you about this position.",
      timestamp: new Date().toLocaleTimeString()
    }]);
    
    // Start timer
    const timer = setInterval(() => {
      setInterviewTime(prev => prev + 1);
    }, 1000);

    toast({
      title: "Interview started!",
      description: "Good luck! Take your time to answer each question.",
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const mockQuestions = [
    "Tell me about yourself and what interests you about this position.",
    "Describe a challenging project you've worked on recently.",
    "How do you handle tight deadlines and pressure?",
    "What are your greatest strengths and how do they apply to this role?",
    "Where do you see yourself in 5 years?",
    "Why are you looking to leave your current position?",
    "What questions do you have for me about the company or role?"
  ];

  const nextQuestion = () => {
    if (questionCount < mockQuestions.length) {
      const newQuestion = mockQuestions[questionCount];
      setCurrentQuestion(newQuestion);
      setQuestionCount(prev => prev + 1);
      setChatHistory(prev => [...prev, {
        type: 'question',
        content: newQuestion,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } else {
      endInterview();
    }
  };

  const endInterview = () => {
    setIsInterviewActive(false);
    toast({
      title: "Interview completed!",
      description: "Great job! Check your dashboard for detailed feedback.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl font-bold mb-4">
              AI Interview
              <span className="text-gradient"> Practice</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Practice with AI-powered interviews tailored to your experience and domain
            </p>
          </div>

          {!isInterviewActive ? (
            /* Setup Section */
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle>Interview Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="domain">Domain/Industry</Label>
                    <Select onValueChange={(value) => setInterviewConfig(prev => ({ ...prev, domain: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your domain" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="software-engineering">Software Engineering</SelectItem>
                        <SelectItem value="data-science">Data Science</SelectItem>
                        <SelectItem value="product-management">Product Management</SelectItem>
                        <SelectItem value="marketing">Digital Marketing</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="consulting">Consulting</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="experience">Experience Level</Label>
                    <Select onValueChange={(value) => setInterviewConfig(prev => ({ ...prev, experience: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                        <SelectItem value="mid">Mid Level (2-5 years)</SelectItem>
                        <SelectItem value="senior">Senior Level (5+ years)</SelectItem>
                        <SelectItem value="lead">Lead/Manager (8+ years)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="position">Position Title</Label>
                    <Input
                      id="position"
                      placeholder="e.g., Senior Frontend Developer"
                      value={interviewConfig.position}
                      onChange={(e) => setInterviewConfig(prev => ({ ...prev, position: e.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="resume">Upload Resume (Optional)</Label>
                    <div className="mt-2">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="resume-upload"
                      />
                      <label htmlFor="resume-upload" className="cursor-pointer">
                        <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                          <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm">
                            {interviewConfig.resumeFile ? interviewConfig.resumeFile.name : "Upload for context-based questions"}
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <Button 
                    onClick={startInterview} 
                    className="w-full btn-gradient py-6 text-lg"
                  >
                    <Play className="h-5 w-5 mr-2" />
                    Start Interview
                  </Button>
                </CardContent>
              </Card>

              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle>What to Expect</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">1</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Personalized Questions</h4>
                        <p className="text-sm text-muted-foreground">Questions tailored to your experience level and domain</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">2</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Context-Based Follow-ups</h4>
                        <p className="text-sm text-muted-foreground">AI analyzes your answers for intelligent follow-up questions</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">3</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Real-time Feedback</h4>
                        <p className="text-sm text-muted-foreground">Get instant feedback on your answers and communication</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">4</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Performance Analytics</h4>
                        <p className="text-sm text-muted-foreground">Detailed analysis of your interview performance</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            /* Interview Interface */
            <div className="space-y-6">
              {/* Interview Header */}
              <Card className="card-elevated animate-fade-in">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-primary" />
                        <span className="font-mono text-lg">{formatTime(interviewTime)}</span>
                      </div>
                      <div className="text-muted-foreground">
                        Question {questionCount} of {mockQuestions.length}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm" onClick={endInterview}>
                        <Pause className="h-4 w-4 mr-1" />
                        End
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setInterviewTime(0)}>
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Current Question */}
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageCircle className="h-5 w-5" />
                    <span>Current Question</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-lg leading-relaxed mb-6">
                    {currentQuestion}
                  </div>
                  <div className="flex justify-center space-x-4">
                    <Button onClick={nextQuestion} className="btn-gradient">
                      {questionCount < mockQuestions.length ? "Next Question" : "Finish Interview"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Chat History */}
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle>Interview Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-64 overflow-y-auto">
                    {chatHistory.map((item, index) => (
                      <div key={index} className={`p-3 rounded-lg ${item.type === 'question' ? 'bg-primary/5 border-l-4 border-primary' : 'bg-muted'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">
                            {item.type === 'question' ? 'AI Interviewer' : 'You'}
                          </span>
                          <span className="text-xs text-muted-foreground">{item.timestamp}</span>
                        </div>
                        <p className="text-sm">{item.content}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIInterview;