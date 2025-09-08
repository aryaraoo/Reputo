import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, Users, Target, DollarSign, Rocket } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface BusinessIdea {
  title: string;
  description: string;
  market_size: string;
  investment_needed: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  pros: string[];
  cons: string[];
  next_steps: string[];
}

export const EntrepreneurGuidance: React.FC = () => {
  const [interests, setInterests] = useState('');
  const [budget, setBudget] = useState('');
  const [timeCommitment, setTimeCommitment] = useState('');
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateIdeas = async () => {
    if (!interests.trim()) {
      toast({
        title: "Please enter your interests",
        description: "We need to know what you're passionate about to generate relevant business ideas.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('conversational-ai', {
        body: {
          message: `Generate 3 business ideas for a new entrepreneur with these details:
          - Interests: ${interests}
          - Budget: ${budget || 'Not specified'}
          - Time commitment: ${timeCommitment || 'Not specified'}
          
          For each idea, provide:
          1. Title (max 10 words)
          2. Description (2-3 sentences)
          3. Market size estimation
          4. Investment needed
          5. Difficulty level (beginner/intermediate/advanced)
          6. Category
          7. 3 pros
          8. 3 cons
          9. 3 immediate next steps
          
          Format as JSON array with these exact keys: title, description, market_size, investment_needed, difficulty_level, category, pros, cons, next_steps`,
          mode: 'idea_generation',
          userId: 'anonymous'
        }
      });

      if (error) throw error;

      // Parse the AI response to extract business ideas
      const content = data.response;
      try {
        // Extract JSON from the response
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsedIdeas = JSON.parse(jsonMatch[0]);
          setIdeas(parsedIdeas);
        } else {
          // Fallback: Create ideas from text response
          const fallbackIdeas: BusinessIdea[] = [{
            title: "Custom Business Idea",
            description: content.substring(0, 200) + "...",
            market_size: "To be researched",
            investment_needed: budget || "Varies",
            difficulty_level: "beginner",
            category: interests.split(',')[0] || "General",
            pros: ["Low barrier to entry", "Growing market", "Scalable"],
            cons: ["Competition exists", "Requires dedication", "Market research needed"],
            next_steps: ["Validate the idea", "Research competitors", "Create a business plan"]
          }];
          setIdeas(fallbackIdeas);
        }
      } catch (parseError) {
        console.error('Error parsing ideas:', parseError);
        // Create a single idea from the response
        setIdeas([{
          title: "AI-Generated Business Opportunity",
          description: content.substring(0, 200) + "...",
          market_size: "Research required",
          investment_needed: budget || "Varies",
          difficulty_level: "beginner",
          category: interests.split(',')[0] || "General",
          pros: ["Personalized suggestion", "Based on your interests", "AI-validated"],
          cons: ["Needs validation", "Market research required", "Competition analysis needed"],
          next_steps: ["Research market demand", "Analyze competitors", "Create prototype/MVP"]
        }]);
      }

      toast({
        title: "Business ideas generated!",
        description: "Review the suggestions below and choose what resonates with you."
      });
    } catch (error) {
      console.error('Error generating ideas:', error);
      toast({
        title: "Error generating ideas",
        description: "Please try again later.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-success';
      case 'intermediate': return 'bg-warning';
      case 'advanced': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="premium-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Rocket className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">Entrepreneur Guidance</CardTitle>
          </div>
          <CardDescription className="text-lg">
            New to business? Let AI help you discover opportunities that match your interests and resources.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-bold mb-2 block">Your Interests & Passions</label>
              <Textarea
                placeholder="e.g., cooking, technology, fitness, teaching, crafts..."
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                className="text-large"
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-bold mb-2 block">Available Budget</label>
              <Input
                placeholder="e.g., ₹1,00,000, ₹10,00,000, or 'minimal'"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="text-large"
              />
            </div>
            <div>
              <label className="text-sm font-bold mb-2 block">Time Commitment</label>
              <Input
                placeholder="e.g., part-time, full-time, weekends"
                value={timeCommitment}
                onChange={(e) => setTimeCommitment(e.target.value)}
                className="text-large"
              />
            </div>
          </div>
          
          <Button 
            onClick={handleGenerateIdeas} 
            disabled={loading}
            className="w-full text-lg py-6"
            size="lg"
          >
            {loading ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                Generating Ideas...
              </>
            ) : (
              <>
                <Lightbulb className="h-5 w-5 mr-2" />
                Generate Business Ideas
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {ideas.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            Your Personalized Business Ideas
          </h2>
          
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            {ideas.map((idea, index) => (
              <Card key={index} className="premium-card hover-lift">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl">{idea.title}</CardTitle>
                    <Badge className={getDifficultyColor(idea.difficulty_level)}>
                      {idea.difficulty_level}
                    </Badge>
                  </div>
                  <CardDescription className="text-base">
                    {idea.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-success" />
                      <span className="font-bold">Market: {idea.market_size}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-warning" />
                      <span className="font-bold">Investment: {idea.investment_needed}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-info" />
                      <span className="font-bold">Category: {idea.category}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-bold text-success mb-1">Pros:</h4>
                      <ul className="text-sm space-y-1">
                        {idea.pros.map((pro, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-success rounded-full" />
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-warning mb-1">Cons:</h4>
                      <ul className="text-sm space-y-1">
                        {idea.cons.map((con, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-warning rounded-full" />
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-primary mb-1">Next Steps:</h4>
                      <ol className="text-sm space-y-1">
                        {idea.next_steps.map((step, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">
                              {i + 1}
                            </div>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};