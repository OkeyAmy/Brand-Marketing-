import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import BrandDNA from "@/components/BrandDNA";
import Campaigns from "@/components/Campaigns";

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
  campaignDescription?: string;
  referenceImages?: string[];
  oneLiner?: string;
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
    console.log('Generating campaigns with:', { campaignDescription });
    if (brandProfile) {
      setBrandProfile({ ...brandProfile, campaignDescription });
      setCurrentScreen("campaigns");
    }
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
  if (currentScreen === "campaigns" && brandProfile) {
    return (
      <Campaigns
        brandProfile={brandProfile}
        campaignDescription={brandProfile.campaignDescription || ""}
        onBack={() => setCurrentScreen("brandDNA")}
      />
    );
  }

  // Default: Show URL input screen
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl space-y-12"
      >
        {/* Header */}
        <div className="text-center space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-6xl font-serif italic text-text-primary"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Add Business URL
          </motion.h1>
        </div>

        {/* URL Input Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-8"
        >
          <div className="relative">
            <Input
              type="text"
              placeholder="www.yourbusiness.com"
              value={url}
              onChange={handleUrlChange}
              onKeyPress={handleKeyPress}
              className="h-20 px-8 text-xl bg-surface border-2 border-border text-text-primary placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary rounded-2xl transition-all"
            />
            {isValidUrl && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="absolute right-6 top-1/2 -translate-y-1/2"
              >
                <div className="w-10 h-10 rounded-full bg-success flex items-center justify-center">
                  <Check className="w-6 h-6 text-white" />
                </div>
              </motion.div>
            )}
          </div>

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            disabled={!isValidUrl || isLoading}
            className="w-full h-20 text-xl font-semibold bg-primary hover:bg-primary-hover text-primary-foreground rounded-2xl transition-all duration-300 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3"
              >
                <div className="w-6 h-6 border-3 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                <span>Analyzing brand...</span>
              </motion.div>
            ) : (
              <span>Continue</span>
            )}
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Index;
