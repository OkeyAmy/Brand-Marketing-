import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import BrandDNA from "@/components/BrandDNA";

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

const Index = () => {
  const [url, setUrl] = useState("");
  const [isValidUrl, setIsValidUrl] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<"input" | "brandDNA" | "campaigns">("input");
  const [brandProfile, setBrandProfile] = useState<BrandProfile | null>(null);

  const validateUrl = (value: string) => {
    try {
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      const isValid = urlPattern.test(value) && value.length > 0;
      setIsValidUrl(isValid);
      return isValid;
    } catch {
      setIsValidUrl(false);
      return false;
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    validateUrl(value);
  };

  const handleContinue = async () => {
    if (!isValidUrl) return;

    setIsLoading(true);
    
    try {
      // Call the edge function to analyze the brand
      const { data, error } = await supabase.functions.invoke('analyze-brand', {
        body: { url }
      });

      if (error) {
        console.error('Error analyzing brand:', error);
        toast.error('Failed to analyze brand. Please try again.');
        return;
      }

      console.log('Brand analysis result:', data);
      setBrandProfile(data);
      setCurrentScreen("brandDNA");
      toast.success('Brand analyzed successfully!');

    } catch (error) {
      console.error('Error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToInput = () => {
    setCurrentScreen("input");
    setBrandProfile(null);
  };

  const handleGenerateCampaigns = (campaignDescription: string) => {
    console.log('Generating campaigns with:', campaignDescription);
    toast.success('Campaign generation starting...');
    // TODO: Implement campaign generation
    setCurrentScreen("campaigns");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && isValidUrl) {
      handleContinue();
    }
  };

  // Show Brand DNA screen if we have a brand profile
  if (currentScreen === "brandDNA" && brandProfile) {
    return (
      <BrandDNA
        brandProfile={brandProfile}
        onBack={handleBackToInput}
        onGenerate={handleGenerateCampaigns}
      />
    );
  }

  // Show campaigns screen
  if (currentScreen === "campaigns") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-text-primary">Campaign Generation</h1>
          <p className="text-text-secondary">This screen will show the generated campaigns</p>
          <Button onClick={handleBackToInput}>Start Over</Button>
        </div>
      </div>
    );
  }

  // Default: Show URL input screen
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl text-center space-y-8"
      >
        {/* Header */}
        <div className="space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-5xl md:text-6xl font-bold tracking-tight text-text-primary"
          >
            Generate On-Brand Marketing Content
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-lg text-text-secondary max-w-xl mx-auto"
          >
            We'll analyze your brand and create campaign-ready visuals in minutes
          </motion.p>
        </div>

        {/* URL Input */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="space-y-4"
        >
          <div className="relative">
            <Input
              type="text"
              placeholder="www.yourbusiness.com"
              value={url}
              onChange={handleUrlChange}
              onKeyPress={handleKeyPress}
              className="h-16 px-6 text-lg bg-surface border-border text-text-primary placeholder:text-text-tertiary focus-visible:ring-primary rounded-xl transition-all"
            />
            {isValidUrl && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center">
                  <Check className="w-5 h-5 text-white" />
                </div>
              </motion.div>
            )}
          </div>

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            disabled={!isValidUrl || isLoading}
            className="w-full h-14 text-lg font-medium bg-primary hover:bg-primary-hover text-primary-foreground rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group"
          >
            {isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2"
              >
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Analyzing brand...
              </motion.div>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Continue
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </span>
            )}
          </Button>

          {/* Desktop Notice */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-sm text-text-tertiary"
          >
            Desktop only - for best results
          </motion.p>
        </motion.div>

        {/* Feature Hints */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="grid grid-cols-3 gap-6 pt-12"
        >
          {[
            { label: "Instant brand analysis", icon: "🎨" },
            { label: "4 creative variations", icon: "✨" },
            { label: "Ready to download", icon: "⚡" },
          ].map((feature, index) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1, duration: 0.6 }}
              className="space-y-2"
            >
              <div className="text-3xl">{feature.icon}</div>
              <p className="text-sm text-text-secondary">{feature.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Index;
