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
  referenceImages?: string[];
  oneLiner?: string;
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
    <div className="min-h-screen bg-background px-8 py-10">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-text-secondary hover:text-text-primary -ml-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Panel - Brand Identity */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-8"
          >
            {/* Brand Header */}
            <div>
              <h2 className="text-5xl font-bold text-text-primary mb-4">
                {brandProfile.businessName}
              </h2>
              <a
                href={brandProfile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg text-text-secondary hover:text-primary transition-colors flex items-center gap-2"
              >
                <span className="text-2xl">🔗</span>
                {brandProfile.url}
              </a>
            </div>

            {/* Logo Placeholder */}
            <div className="bg-white rounded-3xl p-12 flex items-center justify-center border-2 border-border">
              <div className="text-6xl font-black text-background">
                {brandProfile.businessName}
              </div>
            </div>

            {/* Fonts Section */}
            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-6">
                Fonts
              </h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-surface rounded-2xl p-6 flex flex-col items-center justify-center border border-border">
                  <span className="text-5xl text-primary mb-3">Aa</span>
                  <span className="text-sm text-text-secondary">{brandProfile.fonts.heading}</span>
                </div>
                <div className="bg-surface rounded-2xl p-6 flex flex-col items-center justify-center border border-border">
                  <span className="text-4xl text-primary mb-3">Aa</span>
                  <span className="text-sm text-text-secondary">{brandProfile.fonts.body}</span>
                </div>
              </div>
            </div>

            {/* Colors Section */}
            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-6">
                Colors
              </h3>
              <div className="flex gap-4">
                {brandProfile.colors.map((color, index) => (
                  <div key={index} className="flex-1">
                    <div
                      className="w-full aspect-square rounded-2xl border-2 border-border cursor-pointer hover:scale-105 transition-transform shadow-lg mb-3"
                      style={{ backgroundColor: color }}
                      title={`Click to copy ${color}`}
                    />
                    <p className="text-sm text-text-secondary text-center font-mono">
                      {color}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* One Liner */}
            {brandProfile.oneLiner && (
              <div>
                <h3 className="text-xl font-semibold text-text-primary mb-4">
                  One liner
                </h3>
                <p className="text-lg text-text-secondary italic">
                  "{brandProfile.oneLiner}"
                </p>
              </div>
            )}

            {/* Brand Voice */}
            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-4">
                Brand values
              </h3>
              <div className="flex flex-wrap gap-3">
                {brandProfile.brandVoice.map((trait, index) => (
                  <span
                    key={index}
                    className="px-5 py-2 bg-surface border border-border text-text-primary rounded-full text-sm font-medium"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Industry */}
            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-4">
                Industry
              </h3>
              <p className="text-lg text-text-secondary">{brandProfile.industry}</p>
            </div>
          </motion.div>

          {/* Right Panel - Images & Campaign Input */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            {/* Images Section */}
            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-6">
                Images
              </h3>
              <div className="space-y-4">
                {/* Upload Area */}
                <div className="bg-surface border-2 border-dashed border-border rounded-2xl p-12 flex flex-col items-center justify-center hover:border-primary transition-colors cursor-pointer">
                  <div className="text-primary mb-4">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <span className="text-text-secondary">Upload an image</span>
                </div>

                {/* Reference Images Grid */}
                {brandProfile.referenceImages && brandProfile.referenceImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-4">
                    {brandProfile.referenceImages.slice(0, 6).map((image, index) => (
                      <div
                        key={index}
                        className="aspect-square bg-surface rounded-xl overflow-hidden border border-border hover:scale-105 transition-transform cursor-pointer"
                      >
                        <img
                          src={image}
                          alt={`Reference ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Campaign Description */}
            <div className="bg-surface rounded-2xl p-8 border border-border">
              <div className="space-y-6">
                <Textarea
                  placeholder="Describe the campaign you want to make"
                  value={campaignDescription}
                  onChange={(e) => setCampaignDescription(e.target.value)}
                  className="min-h-40 bg-background border-border text-text-primary placeholder:text-muted-foreground resize-none text-lg rounded-xl"
                />
                
                {/* Buttons */}
                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="flex-1 h-14 text-base border-2 border-border hover:bg-surface rounded-xl"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Suggest Ideas
                  </Button>
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="flex-1 h-14 text-base bg-primary hover:bg-primary-hover text-primary-foreground rounded-xl font-semibold"
                  >
                    {isGenerating ? (
                      <motion.div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Generating...
                      </motion.div>
                    ) : (
                      "Generate Campaigns"
                    )}
                  </Button>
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
