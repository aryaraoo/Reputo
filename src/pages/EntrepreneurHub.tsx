import React from 'react';
import { EntrepreneurGuidance } from '@/components/entrepreneur/EntrepreneurGuidance';

export const EntrepreneurHub = () => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-primary">
          Start Your Business Journey
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Thinking about starting a business but not sure where to begin? We can help you explore ideas that match your interests, time, and budget.
        </p>
      </div>

      <EntrepreneurGuidance />
    </div>
  );
};