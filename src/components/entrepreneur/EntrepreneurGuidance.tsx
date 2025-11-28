import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

// Interest categories for dropdown
const INTEREST_OPTIONS = [
  "Technology & Software",
  "Food & Beverage",
  "Health & Fitness",
  "Education & Training",
  "Arts & Crafts",
  "Fashion & Beauty",
  "Home & Garden",
  "Travel & Tourism",
  "Sports & Recreation",
  "Entertainment & Media",
  "Finance & Consulting",
  "Real Estate",
  "E-commerce & Retail",
  "Services & Maintenance",
  "Social Impact & Sustainability"
];

// Time commitment options
const TIME_COMMITMENT_OPTIONS = [
  "Part-time (10-20 hrs/week)",
  "Full-time (40+ hrs/week)",
  "Weekends only",
  "Evenings (2-3 hrs/day)",
  "Flexible schedule"
];

// Budget range options
const BUDGET_OPTIONS = [
  "₹10,000 - ₹50,000",
  "₹50,000 - ₹1,00,000",
  "₹1,00,000 - ₹5,00,000",
  "₹5,00,000 - ₹10,00,000",
  "₹10,00,000+",
  "Custom amount"
];

export const EntrepreneurGuidance: React.FC = () => {
  const [interests, setInterests] = useState('');
  const [budget, setBudget] = useState('');
  const [customBudget, setCustomBudget] = useState('');
  const [timeCommitment, setTimeCommitment] = useState('');
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [previousIdeas, setPreviousIdeas] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [generationCount, setGenerationCount] = useState(0);
  const { toast } = useToast();

  const handleGenerateIdeas = async () => {
    if (!interests.trim()) {
      toast({
        title: "Please select your interests",
        description: "We need to know what you're passionate about to generate relevant business ideas.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    const currentGenerationCount = generationCount + 1;
    const finalBudget = budget === 'Custom amount' ? customBudget : budget;
    
    // Build exclusion list from previous ideas
    const exclusionText = previousIdeas.size > 0 
      ? `\n\nIMPORTANT: Generate completely NEW and DIFFERENT ideas. Do NOT suggest these previously generated ideas: ${Array.from(previousIdeas).join(', ')}`
      : '';
    
    try {
      const { data, error } = await supabase.functions.invoke('conversational-ai', {
        body: {
          message: `Generate 4 unique business ideas for a new entrepreneur with these details:
          - Interests: ${interests}
          - Budget: ${finalBudget || 'Not specified'}
          - Time commitment: ${timeCommitment || 'Not specified'}
          - Generation attempt: #${currentGenerationCount}
          ${exclusionText}
          
          For each idea, provide:
          1. Title (max 10 words) - must be unique and different from previous suggestions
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
      let newIdeas: BusinessIdea[] = [];
      
      try {
        // Extract JSON from the response
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsedIdeas = JSON.parse(jsonMatch[0]);
          newIdeas = parsedIdeas;
        } else {
          // Fallback: Create ideas from text response
          const fallbackIdeas: BusinessIdea[] = [{
            title: "Custom Business Idea",
            description: content.substring(0, 200) + "...",
            market_size: "To be researched",
            investment_needed: finalBudget || "Varies",
            difficulty_level: "beginner",
            category: interests.split(',')[0] || "General",
            pros: ["Low barrier to entry", "Growing market", "Scalable"],
            cons: ["Competition exists", "Requires dedication", "Market research needed"],
            next_steps: ["Validate the idea", "Research competitors", "Create a business plan"]
          }];
          newIdeas = fallbackIdeas;
        }
      } catch (parseError) {
        console.error('Error parsing ideas:', parseError);
        // Create a single idea from the response
        newIdeas = [{
          title: "AI-Generated Business Opportunity",
          description: content.substring(0, 200) + "...",
          market_size: "Research required",
          investment_needed: finalBudget || "Varies",
          difficulty_level: "beginner",
          category: interests.split(',')[0] || "General",
          pros: ["Personalized suggestion", "Based on your interests", "AI-validated"],
          cons: ["Needs validation", "Market research required", "Competition analysis needed"],
          next_steps: ["Research market demand", "Analyze competitors", "Create prototype/MVP"]
        }];
      }
      
      // Track new ideas to avoid repetition
      const newTitles = new Set(previousIdeas);
      newIdeas.forEach(idea => newTitles.add(idea.title));
      setPreviousIdeas(newTitles);
      setIdeas(newIdeas);
      setGenerationCount(currentGenerationCount);

      toast({
        title: currentGenerationCount === 1 ? "Business ideas generated!" : "New ideas generated!",
        description: currentGenerationCount === 1 
          ? "Review the suggestions below and choose what resonates with you."
          : "Fresh ideas are ready! These are completely different from before."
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
      <Card className="border-2">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Rocket className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl font-semibold">Find Your Business Idea</CardTitle>
          </div>
          <CardDescription className="text-base leading-relaxed">
            Not sure where to start? Tell us about yourself and we'll suggest some business ideas that might work for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium mb-2 block text-foreground/80">
                What interests you?
              </label>
              <Select value={interests} onValueChange={setInterests}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose your area of interest..." />
                </SelectTrigger>
                <SelectContent>
                  {INTEREST_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block text-foreground/80">
                Time you can dedicate
              </label>
              <Select value={timeCommitment} onValueChange={setTimeCommitment}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your availability..." />
                </SelectTrigger>
                <SelectContent>
                  {TIME_COMMITMENT_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block text-foreground/80">
                Budget range
              </label>
              <Select value={budget} onValueChange={setBudget}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your budget..." />
                </SelectTrigger>
                <SelectContent>
                  {BUDGET_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {budget === 'Custom amount' && (
                <Input
                  placeholder="Enter custom amount (e.g., ₹2,50,000)"
                  value={customBudget}
                  onChange={(e) => setCustomBudget(e.target.value)}
                  className="mt-2"
                />
              )}
            </div>
          </div>
          
          <Button 
            onClick={handleGenerateIdeas} 
            disabled={loading}
            className="w-full text-base py-5"
            size="lg"
          >
            {loading ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                {generationCount === 0 ? 'Generating ideas...' : 'Finding fresh ideas...'}
              </>
            ) : (
              <>
                <Lightbulb className="h-5 w-5 mr-2" />
                {generationCount === 0 ? 'Generate Ideas' : 'Generate New Ideas'}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {ideas.length > 0 && (
        <div className="space-y-5">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            {generationCount === 1 ? 'Here are some ideas for you' : `Fresh ideas (Batch #${generationCount})`}
          </h2>
          
          <div className="grid gap-5 md:grid-cols-1 lg:grid-cols-2">
            {ideas.map((idea, index) => (
              <Card key={index} className="border-2 hover:shadow-md transition-shadow">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-lg font-semibold leading-tight">{idea.title}</CardTitle>
                    <Badge variant="secondary" className={`${getDifficultyColor(idea.difficulty_level)} text-xs`}>
                      {idea.difficulty_level}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm leading-relaxed">
                    {idea.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <TrendingUp className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Market</p>
                        <p className="font-medium">{idea.market_size}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <DollarSign className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Investment</p>
                        <p className="font-medium">{idea.investment_needed}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <h4 className="text-sm font-semibold text-success mb-1.5">Why it could work:</h4>
                      <ul className="text-sm space-y-1.5">
                        {idea.pros.map((pro, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-success mt-1">•</span>
                            <span className="flex-1">{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-orange-600 mb-1.5">Things to consider:</h4>
                      <ul className="text-sm space-y-1.5">
                        {idea.cons.map((con, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-orange-600 mt-1">•</span>
                            <span className="flex-1">{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t">
                      <h4 className="text-sm font-semibold text-primary mb-2">How to start:</h4>
                      <ol className="text-sm space-y-2">
                        {idea.next_steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="flex-shrink-0 w-5 h-5 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                              {i + 1}
                            </span>
                            <span className="flex-1">{step}</span>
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