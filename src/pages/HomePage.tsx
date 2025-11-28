import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Rocket, TrendingUp, Brain, Target, Users, BarChart3 } from 'lucide-react';

export const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-primary">
          Welcome to Reputo
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Whether you're just starting out or already running a business, we're here to help you grow. Choose your path below.
        </p>
      </div>

      {/* Journey Cards */}
      <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {/* New Entrepreneur Path */}
        <Card className="border-2 hover:shadow-lg transition-all cursor-pointer group" onClick={() => navigate('/entrepreneur')}>
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Rocket className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-semibold">Just Starting Out?</CardTitle>
            <CardDescription className="text-base leading-relaxed">
              Get help finding a business idea that fits your interests and budget
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Brain className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Business idea suggestions</p>
                  <p className="text-sm text-muted-foreground">Based on what you know and like</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Target className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Step-by-step guidance</p>
                  <p className="text-sm text-muted-foreground">What to do next, made simple</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Market insights</p>
                  <p className="text-sm text-muted-foreground">Understand your potential customers</p>
                </div>
              </div>
            </div>
            <Button 
              className="w-full" 
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/entrepreneur');
              }}
            >
              Get Started
            </Button>
          </CardContent>
        </Card>

        {/* Existing Startup Path */}
        <Card className="border-2 hover:shadow-lg transition-all cursor-pointer group" onClick={() => navigate('/startup')}>
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-semibold">Already in Business?</CardTitle>
            <CardDescription className="text-base leading-relaxed">
              Analyze your data and get insights to grow your existing business
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <BarChart3 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Sales analytics</p>
                  <p className="text-sm text-muted-foreground">Understand your numbers better</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Target className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Competition research</p>
                  <p className="text-sm text-muted-foreground">See what others are doing</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Brain className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Smart recommendations</p>
                  <p className="text-sm text-muted-foreground">Actions to improve performance</p>
                </div>
              </div>
            </div>
            <Button 
              className="w-full" 
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/startup');
              }}
            >
              Analyze My Business
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Features Section */}
      <div className="text-center space-y-8">
        <h2 className="text-4xl font-black">Why Choose REPUTO?</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="premium-card">
            <CardHeader className="text-center">
              <Brain className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle className="text-xl font-black">AI-Powered Intelligence</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-muted-foreground">
                Advanced AI algorithms provide personalized insights and recommendations for your business growth.
              </p>
            </CardContent>
          </Card>
          
          <Card className="premium-card">
            <CardHeader className="text-center">
              <BarChart3 className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle className="text-xl font-black">Comprehensive Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-muted-foreground">
                Deep dive into your business data with interactive charts and real-time performance metrics.
              </p>
            </CardContent>
          </Card>
          
          <Card className="premium-card">
            <CardHeader className="text-center">
              <Target className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle className="text-xl font-black">Strategic Guidance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-muted-foreground">
                Get actionable strategies and competitor insights to stay ahead in your market.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
