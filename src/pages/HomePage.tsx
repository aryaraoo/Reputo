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
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-black bg-gradient-primary bg-clip-text text-transparent">
          Choose Your Business Journey
        </h1>
        <p className="text-2xl font-bold text-muted-foreground max-w-4xl mx-auto">
          Whether you're starting from scratch or scaling your existing startup, 
          we have the perfect AI-powered tools for your business success.
        </p>
      </div>

      {/* Journey Cards */}
      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* New Entrepreneur Path */}
        <Card className="premium-card hover-lift group cursor-pointer" onClick={() => navigate('/entrepreneur')}>
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <Rocket className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-black">New Entrepreneur</CardTitle>
            <CardDescription className="text-lg font-bold">
              Just starting out? No idea where to begin?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Brain className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">AI-Generated Business Ideas</span>
              </div>
              <div className="flex items-center gap-3">
                <Target className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">Personalized Guidance</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">Market Research Assistance</span>
              </div>
            </div>
            <Button 
              className="w-full text-lg py-6 font-black" 
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/entrepreneur');
              }}
            >
              Start Your Journey
            </Button>
          </CardContent>
        </Card>

        {/* Existing Startup Path */}
        <Card className="premium-card hover-lift group cursor-pointer" onClick={() => navigate('/startup')}>
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <TrendingUp className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-black">Existing Startup</CardTitle>
            <CardDescription className="text-lg font-bold">
              Already have a business? Let's scale it up!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">Business Analytics</span>
              </div>
              <div className="flex items-center gap-3">
                <Target className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">Competitor Analysis</span>
              </div>
              <div className="flex items-center gap-3">
                <Brain className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">AI-Powered Insights</span>
              </div>
            </div>
            <Button 
              className="w-full text-lg py-6 font-black" 
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/startup');
              }}
            >
              Analyze Your Business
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
