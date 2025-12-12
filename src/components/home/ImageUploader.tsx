
"use client";

import { useState, type DragEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { generateReadingPreview } from '@/ai/flows/generate-reading-preview';
import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { GlowingCard } from '@/components/ui/glowing-card';
import { useToast } from '@/hooks/use-toast';
import { Hand, Sparkles, X, LoaderCircle, ArrowRight, Share2, AlertTriangle, Map, Route, Upload, ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from "@/components/ui/label"
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';


export default function ImageUploader() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [palmImage, setPalmImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<string | null>(null);
  const [isPreviewable, setIsPreviewable] = useState(false);
  const [selectedHand, setSelectedHand] = useState<'Left' | 'Right' | null>(null);
  const router = useRouter();
  const { toast } = useToast();


  const processImage = (dataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new window.Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        if (ctx) {
          ctx.filter = 'grayscale(100%) contrast(200%)';
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL(img.src.startsWith('data:image/png') ? 'image/png' : 'image/jpeg'));
        } else {
          reject('Could not get canvas context');
        }
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  };

  const generatePreviewForImage = async (dataUrl: string, hand: 'Left' | 'Right') => {
    setIsLoading(true);
    setError(null);
    setPreviewReport(null);
    setIsPreviewable(false);
    setSelectedHand(hand);
    
    try {
      const processedDataUrl = await processImage(dataUrl);
      setImagePreview(processedDataUrl);
      
      try {
        const result = await generateReadingPreview({ 
          palmImage: processedDataUrl,
          selectedHand: hand 
        });
        
        if (result.isPreviewable) {
          setPreviewReport(result.report);
          setIsPreviewable(true);
          setPalmImage(processedDataUrl);
        } else {
          setError(result.report);
          setPreviewReport(result.report);
          setIsPreviewable(false);
          setPalmImage(null);
        }
      } catch (aiError) {
          setError(`The AI mystic is having trouble reading this image. Please try a different photo.`);
          setIsPreviewable(false); 
          setPalmImage(null);
      }
      
    } catch (err) {
      let errorMessage = 'An unknown error occurred while processing the image.';
      if (err instanceof Error) {
          errorMessage = `Failed to process image. ${err.message}`;
      }
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Image Processing Failed',
        description: 'There was an issue preparing your image.',
      });
    } finally {
      setIsLoading(false);
    }
  }


  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>, hand: 'Left' | 'Right') => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file, hand);
    }
  };

  const resetUploader = () => {
    setImagePreview(null);
    setPalmImage(null);
    setPreviewReport(null);
    setError(null);
    setIsLoading(false);
    setIsPreviewable(false);
    setSelectedHand(null);

    const leftInput = document.getElementById('file-input-Left') as HTMLInputElement;
    if(leftInput) leftInput.value = "";
    
    const rightInput = document.getElementById('file-input-Right') as HTMLInputElement;
    if(rightInput) rightInput.value = "";
  };
  
  const handleGetFullReading = () => {
    if (palmImage && selectedHand && isPreviewable) {
        localStorage.removeItem('fullReport'); // Clear any stale report
        localStorage.setItem('palmImageUri', palmImage);
        
        // ** THE FIX IS HERE **
        // Read the existing data from the dashboard flow, and MERGE the new hand selection.
        const existingFormData = JSON.parse(localStorage.getItem('palmReadingFormData') || '{}');
        const updatedFormData = { ...existingFormData, hand: selectedHand };
        
        localStorage.setItem('palmReadingFormData', JSON.stringify(updatedFormData));
        
        router.push('/reading');
    }
}

  const handleFileSelect = (file: File, hand: 'Left' | 'Right') => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalDataUrl = e.target?.result as string;
      generatePreviewForImage(originalDataUrl, hand);
    };
    reader.readAsDataURL(file);
  };

  const handleShare = async () => {
    if (!previewReport) return;

    const shareData = {
      title: 'Palm Reading Club - My Reading Glimpse',
      text: `${previewReport}\n\nI just got a free AI palm reading glimpse! See what your future holds:`,
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast({
          title: 'Shared Successfully!',
          description: 'Your reading preview has been shared.',
        });
      } catch (error) {
        console.log('Share was cancelled or failed', error);
      }
    } else {
      navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      toast({
        title: 'Copied to Clipboard!',
        description: 'Your reading preview is ready to paste and share.',
      });
    }
  };

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
      {!imagePreview ? (
        <motion.div
          key="selection"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="p-0 md:p-8 space-y-6"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <input type="file" id="file-input-Left" name="file-input-Left" className="hidden" accept="image/*" onChange={(e) => onFileChange(e, 'Left')} />
                <input type="file" id="file-input-Right" name="file-input-Right" className="hidden" accept="image/*" onChange={(e) => onFileChange(e, 'Right')} />

                <Label htmlFor="file-input-Left" className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full text-center",
                    "border-primary/50 bg-card/50 hover:bg-card/80 hover:border-primary"
                    )}>
                    <Hand className="w-8 h-8 md:w-10 md:h-10 mb-3 text-primary" />
                    <span className="font-headline text-xl md:text-2xl mb-2">Past & Potential</span>
                    <span className="text-base font-normal text-muted-foreground">Explore the map you were born with.</span>
                </Label>
                <Label htmlFor="file-input-Right" className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full text-center",
                    "border-primary/50 bg-card/50 hover:bg-card/80 hover:border-primary"
                    )}>
                    <Hand className="w-8 h-8 md:w-10 md:h-10 mb-3 text-primary" />
                    <span className="font-headline text-xl md:text-2xl mb-2">Action & Future</span>
                    <span className="text-base font-normal text-muted-foreground">Chart the path you are currently paving.</span>
                </Label>
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm p-4 rounded-lg bg-muted/50 border border-border/50">
              <ShieldCheck className="h-5 w-5 text-accent" />
              <p>We value your privacy. Your camera is never activated. Please upload an image to begin.</p>
            </div>
        </motion.div>
      ) : (
        <motion.div
          key="preview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col md:flex-row gap-8 items-start p-0 md:p-8"
        >
            <div className="w-full md:w-1/3">
                <h3 className="font-headline text-3xl mb-4">Your Chosen Path: {selectedHand === 'Left' ? 'Past & Potential' : 'Action & Future'}</h3>
                <div className="relative aspect-square w-full max-w-sm mx-auto rounded-lg overflow-hidden shadow-lg border-2 border-primary/20">
                    <Image
                    src={imagePreview}
                    alt="Palm preview"
                    fill
                    className="object-cover"
                    />
                    <Button
                    variant="default"
                    size="icon"
                    className="absolute top-2 right-2 rounded-full h-8 w-8 z-10 bg-black/50 hover:bg-black/70 text-white"
                    onClick={resetUploader}
                    >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove image</span>
                    </Button>
                </div>
            </div>

            <div className="w-full md:w-2/3">
                {isLoading && (
                    <div className="flex items-center justify-center p-12 text-center border rounded-lg bg-muted/50">
                        <div className="flex flex-col items-center gap-4">
                            <LoaderCircle className="w-10 h-10 animate-spin text-primary" />
                            <p className="text-muted-foreground">Our AI mystic is gazing into your palm...</p>
                        </div>
                    </div>
                )}
                {previewReport && !isLoading && (
                    <GlowingCard>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <Sparkles className="w-6 h-6 text-accent"/>
                                <CardTitle className="font-headline text-3xl">A Peek into Your Destiny</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xl leading-relaxed">{previewReport}</p>
                        </CardContent>
                        {isPreviewable ? (
                            <CardFooter className="flex-wrap gap-4">
                               <Button size="lg" className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleGetFullReading} disabled={!isPreviewable}>
                                    Answer More Questions <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                                <Button size="lg" variant="outline" className="flex-1" onClick={handleShare}>
                                    <Share2 className="mr-2 h-5 w-5" /> Share Preview
                                </Button>
                            </CardFooter>
                        ) : (
                            <CardFooter>
                                <Alert variant="destructive" className="w-full">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Reading Not Possible</AlertTitle>
                                    <AlertDescription>{error || "This image cannot be read. Please try a different photo."}</AlertDescription>
                                </Alert>
                            </CardFooter>
                        )}
                    </GlowingCard>
                )}
            </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

    