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
            className="text-text-secondary hover:text-text-primary -ml-2 mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Brand DNA
          </Button>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-12"
          >
            <div className="bg-surface border border-border rounded-3xl p-12">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-text-primary">
                    Generating your campaigns...
                  </h3>
                  <p className="text-lg text-text-secondary">
                    Creating 4 unique variations using AI
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-3">
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-sm text-text-tertiary text-center">
                  {progress < 30 && "Analyzing brand identity..."}
                  {progress >= 30 && progress < 60 && "Generating creative concepts..."}
                  {progress >= 60 && progress < 90 && "Rendering campaign visuals..."}
                  {progress >= 90 && "Finalizing designs..."}
                </p>
              </div>
            </div>

            {/* Loading Skeleton Grid */}
            <div className="grid grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-4">
                  <div className="aspect-[3/4] bg-surface rounded-3xl animate-pulse border border-border" />
                  <div className="h-6 bg-surface rounded-lg animate-pulse w-3/4" />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Results Grid */}
        {!isLoading && campaigns.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-12"
          >
            {/* Campaign Description */}
            <div className="bg-surface border border-border rounded-3xl p-8">
              <p className="text-xl text-text-secondary">
                {campaignDescription || "General brand awareness campaign"}
              </p>
            </div>

            {/* Campaigns Grid */}
            <div className="grid grid-cols-4 gap-8">
              {campaigns.map((campaign, index) => (
                <motion.div
                  key={campaign.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group cursor-pointer"
                >
                  <div className="relative mb-6">
                    <div className="aspect-[3/4] overflow-hidden rounded-3xl bg-surface border border-border shadow-lg group-hover:shadow-2xl transition-all duration-300">
                      <img
                        src={campaign.imageUrl}
                        alt={campaign.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl flex items-center justify-center">
                      <Button
                        onClick={() => handleDownload(campaign)}
                        className="bg-primary hover:bg-primary-hover text-primary-foreground h-14 px-8 text-lg rounded-2xl shadow-xl"
                      >
                        <Download className="w-5 h-5 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-text-primary text-center">
                    {campaign.name}
                  </h3>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Campaigns;
