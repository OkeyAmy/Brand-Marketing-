import { motion } from "framer-motion";
import { ArrowLeft, Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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

interface Campaign {
  id: number;
  name: string;
  imageUrl: string;
  description: string;
}

interface CampaignsProps {
  brandProfile: BrandProfile;
  campaignDescription: string;
  onBack: () => void;
}

const Campaigns = ({ brandProfile, campaignDescription, onBack }: CampaignsProps) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    generateCampaigns();
  }, []);

  const generateCampaigns = async () => {
    setIsLoading(true);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);

    try {
      const { data, error } = await supabase.functions.invoke('generate-campaigns', {
        body: { brandProfile, campaignDescription }
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (error) {
        console.error('Error generating campaigns:', error);
        toast.error('Failed to generate campaigns. Please try again.');
        return;
      }

      console.log('Campaigns generated:', data);
      setCampaigns(data.campaigns);
      toast.success('Campaigns generated successfully!');
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = (campaign: Campaign) => {
    const link = document.createElement('a');
    link.href = campaign.imageUrl;
    link.download = `${brandProfile.businessName}-${campaign.name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Campaign downloaded!');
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
            Back to Brand DNA
          </Button>
          
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Your Campaign Variations
          </h1>
          <p className="text-text-secondary">
            {brandProfile.businessName} • {campaignDescription || 'General brand awareness'}
          </p>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="bg-surface border border-border rounded-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-text-primary">
                    Generating your campaigns...
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Creating 4 unique variations using AI
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="w-full h-2 bg-surface-dark rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-xs text-text-tertiary text-center">
                  {progress < 30 && "Analyzing brand identity..."}
                  {progress >= 30 && progress < 60 && "Generating creative concepts..."}
                  {progress >= 60 && progress < 90 && "Rendering campaign visuals..."}
                  {progress >= 90 && "Finalizing designs..."}
                </p>
              </div>
            </div>

            {/* Loading Skeleton */}
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-surface border border-border rounded-xl p-4 space-y-4">
                  <div className="aspect-video bg-surface-dark rounded-lg animate-pulse" />
                  <div className="h-6 bg-surface-dark rounded animate-pulse w-1/2" />
                  <div className="h-4 bg-surface-dark rounded animate-pulse w-3/4" />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Results */}
        {!isLoading && campaigns.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {campaigns.map((campaign, index) => (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-surface border border-border rounded-xl overflow-hidden group hover:shadow-lg transition-shadow"
              >
                <div className="aspect-video overflow-hidden bg-surface-dark">
                  <img
                    src={campaign.imageUrl}
                    alt={campaign.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold text-text-primary">
                      {campaign.name}
                    </h3>
                    <p className="text-sm text-text-secondary">
                      {campaign.description}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleDownload(campaign)}
                    className="w-full bg-primary hover:bg-primary-hover text-primary-foreground"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Campaigns;
