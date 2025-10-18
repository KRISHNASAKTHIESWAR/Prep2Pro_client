import React, { useState, useRef, useEffect } from "react";
import { flushSync } from "react-dom";
import { io, Socket } from "socket.io-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageCircle, Pause, RotateCcw, Clock, Upload, Volume2, VolumeX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AIInterview: React.FC = () => {
  const chatBoxRef = useRef<HTMLDivElement | null>(null);
  const [isInterviewActive, setIsInterviewActive] = useState(false);
  const [interviewConfig, setInterviewConfig] = useState({
    domain: "",
    experience: "",
    position: "",
    resumeFile: null as File | null,
  });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionCount, setQuestionCount] = useState(1);
  const [interviewTime, setInterviewTime] = useState(0);
  const [chatHistory, setChatHistory] = useState<
    { type: "question" | "answer"; content: string; timestamp: string }[]
  >([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [improvements, setImprovements] = useState<string | null>(null);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const socketRef = useRef<Socket | null>(null);
  const questionBufferRef = useRef<string>("");
  const chunkTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Text-to-Speech using Google Cloud TTS API
  const speakText = async (text: string) => {
    if (!isVoiceEnabled || !text.trim()) {
      console.log("Voice disabled or empty text, skipping TTS");
      return;
    }

    try {
      console.log("🎙️ Generating speech for:", text.substring(0, 100) + "...");
      setIsSpeaking(true);

      // Call backend TTS API
      const response = await fetch("http://localhost:5000/interview/text-to-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("TTS API Error:", response.status, errorText);
        throw new Error(`TTS request failed: ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Received audio data from backend");
      
      // Create and play audio
      const audio = new Audio(`data:audio/mp3;base64,${data.audio}`);
      audioRef.current = audio;

      audio.onended = () => {
        console.log("✅ Speech completed");
        setIsSpeaking(false);
      };

      audio.onerror = (err) => {
        console.error("❌ Audio playback error:", err);
        setIsSpeaking(false);
      };

      console.log("🔊 Starting audio playback...");
      await audio.play();
      console.log("🔊 Audio is playing");
    } catch (error) {
      console.error("❌ Error in TTS:", error);
      setIsSpeaking(false);
      toast({
        title: "Voice Error",
        description: error instanceof Error ? error.message : "Failed to generate speech",
        variant: "destructive",
      });
    }
  };

  // Stop any ongoing speech
  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsSpeaking(false);
  };

  // Toggle voice on/off
  const toggleVoice = () => {
    if (isSpeaking) {
      stopSpeaking();
    }
    setIsVoiceEnabled(!isVoiceEnabled);
  };

  // WebSocket connection setup (run once)
  useEffect(() => {
    socketRef.current = io("http://localhost:5000", {
      transports: ['websocket', 'polling'], // Try websocket first, fallback to polling
      upgrade: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current.on("connect", () => {
      console.log("✅ WebSocket connected successfully!");
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("❌ WebSocket connection error:", error);
    });

    socketRef.current.on("disconnect", (reason) => {
      console.log("⚠️ WebSocket disconnected:", reason);
    });

    socketRef.current.on("interviewer_chunk", (data) => {
      console.log("Received chunk:", data.chunk); // Debug log
      
      // Update buffer immediately
      const newContent = questionBufferRef.current + data.chunk;
      questionBufferRef.current = newContent;
      
      // Force synchronous rendering to show each chunk immediately
      flushSync(() => {
        setIsLoading(false);
        
        // If this is the first chunk, add a new question to chat history
        if (newContent === data.chunk) {
          console.log("First chunk - creating new message");
          setChatHistory((prev) => [
            ...prev,
            {
              type: "question",
              content: data.chunk,
              timestamp: new Date().toLocaleTimeString(),
            },
          ]);
        } else {
          // Update the last question in chat history with accumulated chunks
          console.log("Updating existing message with:", newContent);
          setChatHistory((prev) => {
            if (prev.length === 0) return prev;
            const last = prev[prev.length - 1];
            if (last.type === "question") {
              return [
                ...prev.slice(0, -1),
                { ...last, content: newContent },
              ];
            }
            return prev;
          });
        }
      });
      
      // Reset buffer after stream completes
      if (chunkTimeoutRef.current) clearTimeout(chunkTimeoutRef.current);
      chunkTimeoutRef.current = setTimeout(() => {
        console.log("Stream complete, resetting buffer");
        const finalQuestion = questionBufferRef.current;
        questionBufferRef.current = "";
        
        // Speak the complete question after a short delay
        if (finalQuestion) {
          setTimeout(() => {
            speakText(finalQuestion);
          }, 300);
        }
      }, 500);
    });

    // Handle clear_buffer event (for fallback streaming)
    socketRef.current.on("clear_buffer", (data) => {
      console.log("Clearing buffer for fresh start");
      questionBufferRef.current = "";
      // Remove the last incomplete message if exists
      flushSync(() => {
        setChatHistory((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.type === "question" && last.content.length > 0) {
            return prev.slice(0, -1);
          }
          return prev;
        });
      });
    });

    socketRef.current.on("interviewer_message", (data) => {
      setChatHistory((prev) => [
        ...prev,
        {
          type: "question",
          content: data.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    });

    socketRef.current.on("user_message", (data) => {
      setChatHistory((prev) => [
        ...prev,
        {
          type: "answer",
          content: data.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    });

    return () => {
      socketRef.current?.disconnect();
      if (chunkTimeoutRef.current) clearTimeout(chunkTimeoutRef.current);
    };
  }, []);

  // Autoscroll effect (run when chat history changes)
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // --- Dynamic round mapping ---
  const roundOptions: Record<string, { value: string; label: string }[]> = {
    SDE: [
      { value: "TECHNICAL_1", label: "Technical 1 (Coding)" },
      { value: "TECHNICAL_2", label: "Technical 2 (Conceptual)" },
      { value: "HR", label: "HR" },
    ],
    FSD: [
      { value: "TECHNICAL", label: "Technical" },
      { value: "HR", label: "HR" },
    ],
    DS: [
      { value: "TECHNICAL", label: "Technical" },
      { value: "HR", label: "HR" },
    ],
  };

  // Timer effect for interview duration
  useEffect(() => {
    if (isInterviewActive) {
      timerRef.current = setInterval(
        () => setInterviewTime((prev) => prev + 1),
        1000
      );
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isInterviewActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast({
          title: "Invalid file format",
          description: "Please upload a PDF file only.",
          variant: "destructive",
        });
        return;
      }
      setInterviewConfig((prev) => ({ ...prev, resumeFile: file }));
      toast({
        title: "Resume uploaded",
        description: "Your resume will be used for context-based questions.",
      });
    }
  };

  const startInterview = async () => {
    if (
      !interviewConfig.domain ||
      !interviewConfig.experience ||
      !interviewConfig.position
    ) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("domain", interviewConfig.domain);
      formData.append("type", interviewConfig.experience);
      if (interviewConfig.resumeFile)
        formData.append("resume", interviewConfig.resumeFile);

      const res = await fetch("http://localhost:5000/interview/initialize", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSessionId(data.session_id);
      setIsInterviewActive(true);
      setQuestionCount(1);
      const firstQuestion =
        data.interviewer_response?.[0]?.content || "Welcome! Let's begin.";
      setCurrentQuestion(firstQuestion);
      setChatHistory([
        {
          type: "question",
          content: firstQuestion,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      setInterviewTime(0);
      setImprovements(null);

      toast({
        title: "Interview started!",
        description: "Good luck! Take your time to answer each question.",
      });
    } catch (err: any) {
      toast({
        title: "Initialization failed",
        description: err.message || "Could not start the interview.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getImprovements = async (currSessionId: string) => {
    try {
      const formData = new FormData();
      formData.append("session_id", currSessionId);

      const res = await fetch("http://localhost:5000/interview/improvements", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (res.ok && data.improvements) {
        setImprovements(data.improvements);
      }
    } catch {
      // Optional toast for failure
    }
  };

  const submitAnswer = async () => {
    if (!sessionId || !userInput.trim()) return;
    setIsLoading(true);
    
    // Add user answer to chat history immediately
    setChatHistory((prev) => [
      ...prev,
      {
        type: "answer",
        content: userInput,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
    
    const currentAnswer = userInput;
    setUserInput("");
    
    try {
      // Send answer to backend via HTTP to trigger next question
      const formData = new FormData();
      formData.append("session_id", sessionId);
      formData.append("user_answer", currentAnswer);
      const res = await fetch("http://localhost:5000/interview/next_question", {
        method: "POST",
        body: formData,
      });

      if (res.status === 408) {
        const data = await res.json();
        setChatHistory((prev) => [
          ...prev,
          {
            type: "question",
            content: data.message,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
        setIsInterviewActive(false);
        setCurrentQuestion(data.message);
        await getImprovements(sessionId);
        setSessionId(null);
        return;
      }

      // Increment question count when we receive a new question
      setQuestionCount((prev) => prev + 1);
      
      // The next question will be received via WebSocket and handled by the event listener
    } catch (err: any) {
      toast({
        title: "Error submitting answer",
        description: err.message || "Could not proceed to next question.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const endInterview = async () => {
    setIsInterviewActive(false);
    if (sessionId) await getImprovements(sessionId);
    if (timerRef.current) clearInterval(timerRef.current);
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
              AI Interview <span className="text-gradient">Practice</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Practice with AI-powered interviews tailored to your experience and domain
            </p>
          </div>

          {/* Setup Section */}
          {!isInterviewActive && !improvements && (
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle>Interview Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Domain select */}
                  <div>
                    <Label htmlFor="domain">Domain/Industry</Label>
                    <Select
                      onValueChange={(value) =>
                        setInterviewConfig((prev) => ({
                          ...prev,
                          domain: value,
                          experience: "", // Reset round on domain change
                        }))
                      }
                      value={interviewConfig.domain}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your domain" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SDE">
                          Software Development Engineer (SDE)
                        </SelectItem>
                        <SelectItem value="FSD">
                          Full Stack Developer (FSD)
                        </SelectItem>
                        <SelectItem value="DS">
                          Data Scientist (DS)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Round/Experience select */}
                  <div>
                    <Label htmlFor="experience">Interview Round</Label>
                    <Select
                      onValueChange={(value) =>
                        setInterviewConfig((prev) => ({
                          ...prev,
                          experience: value,
                        }))
                      }
                      value={interviewConfig.experience}
                      disabled={!interviewConfig.domain}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            interviewConfig.domain
                              ? "Select interview round"
                              : "Select domain first"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {interviewConfig.domain &&
                          roundOptions[
                            interviewConfig.domain as "SDE" | "FSD" | "DS"
                          ].map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Position input */}
                  <div>
                    <Label htmlFor="position">Position Title</Label>
                    <Input
                      id="position"
                      placeholder="e.g., Senior Frontend Developer"
                      value={interviewConfig.position}
                      onChange={(e) =>
                        setInterviewConfig((prev) => ({
                          ...prev,
                          position: e.target.value,
                        }))
                      }
                    />
                  </div>
                  {/* Resume input */}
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
                            {interviewConfig.resumeFile
                              ? interviewConfig.resumeFile.name
                              : "Upload for context-based questions"}
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>
                  <Button
                    onClick={startInterview}
                    className="w-full btn-gradient py-6 text-lg"
                    disabled={isLoading}
                  >
                    Start Interview
                  </Button>
                </CardContent>
              </Card>
              {/* Expectation Card */}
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
                        <p className="text-sm text-muted-foreground">
                          Questions tailored to your experience level and domain
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">2</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Context-Based Follow-ups</h4>
                        <p className="text-sm text-muted-foreground">
                          AI analyzes your answers for intelligent follow-up questions
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">3</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Real-time Feedback</h4>
                        <p className="text-sm text-muted-foreground">
                          Get instant feedback on your answers and communication
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-primary">4</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Performance Analytics</h4>
                        <p className="text-sm text-muted-foreground">
                          Detailed analysis of your interview performance
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Interview Interface */}
          {isInterviewActive && (
            <div className="space-y-6">
              {/* Interview Header */}
              <Card className="card-elevated animate-fade-in">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-primary" />
                        <span className="font-mono text-lg">
                          {formatTime(interviewTime)}
                        </span>
                      </div>
                      <div className="text-muted-foreground">
                        Question {questionCount}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm" onClick={endInterview}>
                        <Pause className="h-4 w-4 mr-1" />
                        End
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setInterviewTime(0)}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={toggleVoice}
                        className={isVoiceEnabled ? "bg-green-50" : ""}
                        title={isVoiceEnabled ? "Voice Enabled" : "Voice Disabled"}
                      >
                        {isVoiceEnabled ? (
                          <Volume2 className={`h-4 w-4 ${isSpeaking ? "animate-pulse text-green-600" : ""}`} />
                        ) : (
                          <VolumeX className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Chat History + Answer Input at Bottom */}
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle>Interview Progress</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col h-96">
                  <div ref={chatBoxRef} className="space-y-4 overflow-y-auto px-2 flex-1" style={{height: '520px'}}>
                    {chatHistory.map((item, index) => (
                      <div
                        key={index}
                        className={`flex ${item.type === "question" ? "justify-start" : "justify-end"}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-xl shadow-sm text-sm ${
                            item.type === "question"
                              ? "bg-primary/10 text-primary border border-primary/20"
                              : "bg-muted text-foreground border border-muted-foreground/10"
                          }`}
                        >
                          <div className="flex items-center mb-1">
                            <span className="font-semibold mr-2">
                              {item.type === "question" ? "AI Interviewer" : "You"}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {item.timestamp}
                            </span>
                          </div>
                          <div>{item.content}</div>
                        </div>
                      </div>
                    ))}
                    {/* Chat-style loading indicator */}
                    {isLoading && (
                      <div className="flex justify-start animate-fade-in">
                        <div className="max-w-[70%] p-3 rounded-xl shadow-sm bg-primary/10 text-primary border border-primary/20">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold">AI Interviewer</span>
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col space-y-2 pt-2">
                    <Input
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") submitAnswer();
                      }}
                      placeholder="Type your answer and press Enter"
                      disabled={isLoading || !isInterviewActive}
                    />
                    <Button
                      onClick={submitAnswer}
                      className="btn-gradient"
                      disabled={!userInput.trim()}
                    >
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Improvements / Feedback Display */}
          {!isInterviewActive && improvements && (
            <Card className="mt-8 card-elevated">
              <CardHeader>
                <CardTitle>Feedback and Improvements</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap text-sm">
                  {improvements}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIInterview;
