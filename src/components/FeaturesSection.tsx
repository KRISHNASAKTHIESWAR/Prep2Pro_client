import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, MessageCircle, TrendingUp, Shield, Clock, Award } from "lucide-react";
import { Link } from "react-router-dom";

const FeaturesSection = () => {
  const features = [
    {
      icon: FileText,
      title: "ATS Resume Checker",
      description: "Optimize your resume for Applicant Tracking Systems with AI-powered analysis and actionable feedback.",
      benefits: ["Keyword optimization", "Format compliance", "Industry-specific scoring"],
      link: "/ats-checker",
      color: "text-primary"
    },
    {
      icon: MessageCircle,
      title: "AI Interview Practice",
      description: "Practice with AI-powered interviews tailored to your domain and experience level.",
      benefits: ["Context-based questions", "Real-time feedback", "Progress tracking"],
      link: "/ai-interview", 
      color: "text-accent"
    },
    {
      icon: TrendingUp,
      title: "Performance Analytics",
      description: "Track your improvement with detailed analytics and personalized recommendations.",
      benefits: ["Skill assessment", "Progress reports", "Career insights"],
      link: "/dashboard",
      color: "text-success"
    }
  ];

  const highlights = [
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your data is encrypted and never shared with third parties."
    },
    {
      icon: Clock,
      title: "24/7 Availability", 
      description: "Practice interviews and check resumes anytime, anywhere."
    },
    {
      icon: Award,
      title: "Industry Expertise",
      description: "Built by career experts and powered by advanced AI technology."
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Everything You Need to
            <span className="text-gradient block">Land Your Dream Job</span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Our comprehensive platform combines AI technology with career expertise to help you stand out in today's competitive job market.
          </p>
        </div>

        {/* Main Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={feature.title} 
                className="card-feature hover-lift group animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-xl font-semibold mb-2">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                  
                  <div className="space-y-2">
                    {feature.benefits.map((benefit) => (
                      <div key={benefit} className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        <span className="text-sm text-muted-foreground">{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <Button 
                    className="w-full mt-6 group-hover:shadow-lg transition-shadow" 
                    variant="outline"
                    asChild
                  >
                    <Link to={feature.link}>
                      Explore Feature
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Highlights */}
        <div className="grid md:grid-cols-3 gap-8">
          {highlights.map((highlight, index) => {
            const Icon = highlight.icon;
            return (
              <div 
                key={highlight.title}
                className="text-center animate-bounce-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{highlight.title}</h3>
                <p className="text-muted-foreground">{highlight.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;