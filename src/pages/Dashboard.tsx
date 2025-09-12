import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Calendar, FileText, MessageCircle, TrendingUp, User, Mail, MapPin, Edit, Trophy } from "lucide-react";

const Dashboard = () => {
  // Mock user data
  const user = {
    name: "Alex Johnson",
    email: "alex.johnson@email.com",
    location: "San Francisco, CA",
    title: "Senior Frontend Developer",
    avatar: "",
    skills: ["React", "TypeScript", "Node.js", "Python", "AWS"],
    experience: "5 years"
  };

  const stats = [
    { label: "Resumes Analyzed", value: "12", icon: FileText, color: "text-primary" },
    { label: "Interviews Completed", value: "8", icon: MessageCircle, color: "text-accent" },
    { label: "Average ATS Score", value: "85%", icon: TrendingUp, color: "text-success" },
    { label: "Improvement Score", value: "+23%", icon: Trophy, color: "text-warning" },
  ];

  const recentActivity = [
    { type: "ats", title: "ATS Analysis - Software Engineer", score: 88, date: "2 hours ago" },
    { type: "interview", title: "AI Interview - Frontend Position", score: 92, date: "1 day ago" },
    { type: "ats", title: "ATS Analysis - Full Stack Developer", score: 76, date: "3 days ago" },
    { type: "interview", title: "AI Interview - Senior Role", score: 89, date: "5 days ago" },
  ];

  const upcomingTasks = [
    "Update technical skills section",
    "Practice behavioral interview questions",
    "Optimize resume for React developer role",
    "Review feedback from last interview"
  ];

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-background to-muted py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="animate-fade-in">
              <h1 className="text-4xl font-bold mb-2">
                Welcome back,
                <span className="text-gradient"> {user.name}</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Track your progress and continue improving your job search success
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} className="card-elevated hover-lift">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-lg">
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <div className={`text-2xl font-bold ${stat.color}`}>
                            {stat.value}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {stat.label}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Profile Card */}
              <Card className="card-elevated animate-slide-up">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Profile</span>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-xl">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg">{user.name}</h3>
                      <p className="text-sm text-muted-foreground">{user.title}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{user.location}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{user.experience} experience</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="card-elevated animate-slide-up lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-lg">
                            {activity.type === 'ats' ? (
                              <FileText className="h-4 w-4 text-white" />
                            ) : (
                              <MessageCircle className="h-4 w-4 text-white" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium text-sm">{activity.title}</h4>
                            <p className="text-xs text-muted-foreground">{activity.date}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-bold ${activity.score >= 85 ? 'text-success' : activity.score >= 70 ? 'text-warning' : 'text-destructive'}`}>
                            {activity.score}%
                          </div>
                          <Progress value={activity.score} className="w-16 h-2 mt-1" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Tasks */}
            <Card className="card-elevated animate-bounce-in">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Recommended Next Steps</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {upcomingTasks.map((task, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span className="text-sm">{task}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center mt-6 space-x-4">
                  <Button variant="outline" asChild>
                    <a href="/ats-checker">Check Resume</a>
                  </Button>
                  <Button className="btn-gradient" asChild>
                    <a href="/ai-interview">Practice Interview</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;