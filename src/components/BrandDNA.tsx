import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

interface BrandProfile {
  url: string;
  colors: string[];
  fonts: {
    heading: string;
    body: string;
  };
  brandVoice: string[];
  industry: string;
  businessName: string;
}

interface BrandDNAProps {
  brandProfile: BrandProfile;
  onBack: () => void;
  onGenerate: (campaignDescription: string) => void;
}

const BrandDNA = ({ brandProfile, onBack, onGenerate }: BrandDNAProps) => {
  const [campaignDescription, setCampaignDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      onGenerate(campaignDescription);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background px-6 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-text-secondary hover:text-text-primary mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left Panel - Brand Identity */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 space-y-6"
          >
            <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
              {/* Brand Header */}
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-2">
                  {brandProfile.businessName}
                </h2>
                <a
                  href={brandProfile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-text-secondary hover:text-primary transition-colors"
                >
                  {brandProfile.url}
                </a>
              </div>

              {/* Fonts */}
              <div>
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
                  Fonts
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">Aa</span>
                    <span className="text-text-primary">{brandProfile.fonts.heading}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">Aa</span>
                    <span className="text-text-secondary">{brandProfile.fonts.body}</span>
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div>
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
                  Colors
                </h3>
                <div className="flex gap-3">
                  {brandProfile.colors.map((color, index) => (
                    <div key={index} className="space-y-1">
                      <div
                        className="w-12 h-12 rounded-lg border border-border cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                        title={`Click to copy ${color}`}
                      />
                      <p className="text-xs text-text-tertiary text-center">
                        {color}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Brand Voice */}
              <div>
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
                  Brand Voice
                </h3>
                <div className="flex flex-wrap gap-2">
                  {brandProfile.brandVoice.map((trait, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>

              {/* Industry */}
              <div>
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-2">
                  Industry
                </h3>
                <p className="text-text-primary">{brandProfile.industry}</p>
              </div>
            </div>
          </motion.div>

          {/* Right Panel - Campaign Input */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 space-y-6"
          >
            <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
              <h2 className="text-2xl font-bold text-text-primary">
                Campaign Parameters
              </h2>

              {/* Campaign Description */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-text-primary">
                  What are you promoting?
                  <span className="text-text-tertiary ml-2">(Optional)</span>
                </label>
                <Textarea
                  placeholder={`E.g., "New product launch", "Seasonal sale", "Brand awareness campaign"...`}
                  value={campaignDescription}
                  onChange={(e) => setCampaignDescription(e.target.value)}
                  className="min-h-32 bg-background border-border text-text-primary placeholder:text-text-tertiary resize-none"
                />
                <p className="text-xs text-text-tertiary">
                  Describe your campaign goal or leave empty for general brand content
                </p>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full h-14 text-lg font-medium bg-primary hover:bg-primary-hover text-primary-foreground rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-50 group"
              >
                {isGenerating ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Starting generation...
                  </motion.div>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Generate Campaigns
                  </span>
                )}
              </Button>

              {/* Info */}
              <div className="pt-4 border-t border-border">
                <div className="flex items-start gap-3 text-sm text-text-secondary">
                  <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5 text-primary" />
                  <p>
                    We'll create 4 unique campaign variations using your brand colors,
                    fonts, and voice. Each will have a different creative approach.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BrandDNA;
