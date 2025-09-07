import React from 'react';
import { EntrepreneurGuidance } from '@/components/entrepreneur/EntrepreneurGuidance';

export const EntrepreneurHub = () => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black bg-gradient-primary bg-clip-text text-transparent">
          Entrepreneur Launchpad
        </h1>
        <p className="text-xl font-bold text-muted-foreground max-w-3xl mx-auto">
          New to business? Get AI-powered guidance, discover opportunities, and learn how to start your entrepreneurial journey from scratch.
        </p>
      </div>

      <EntrepreneurGuidance />
    </div>
  );
};