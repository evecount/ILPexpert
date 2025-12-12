
"use client";

import { useState, useRef, type DragEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { generateReadingPreview } from '@/ai/flows/generate-reading-preview';
import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { GlowingCard } from '@/components/ui/glowing-card';
import { useToast } from '@/hooks/use-toast';
import { Hand, Sparkles, UploadCloud, X, LoaderCircle, ArrowRight, Share2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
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
  const [isDragging, setIsDragging] = useState(false);
  const [selectedHand, setSelectedHand] = useState<'Left' | 'Right' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    
    if (!selectedHand) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const originalDataUrl = e.target?.result as string;
      setIsLoading(true);
      setError(null);
      setPreviewReport(null);
      setIsPreviewable(false);
      
      try {
        const processedDataUrl = await processImage(originalDataUrl);
        setImagePreview(processedDataUrl);
        
        try {
          const result = await generateReadingPreview({ 
            palmImage: processedDataUrl,
            selectedHand: selectedHand 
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
            console.error("AI Preview Generation Failed:", aiError);
            const errorMessage = aiError instanceof Error ? aiError.message : 'An unexpected error occurred.';
            setError(`The AI mystic is having trouble reading this image. ${errorMessage}`);
            setIsPreviewable(false); 
            setPalmImage(null);
        }
        
      } catch (err) {
        console.error(err);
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
    };
    reader.readAsDataURL(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (selectedHand) {
      setIsDragging(true);
    }
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (selectedHand) {
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    }
  };

  const openFileDialog = () => {
    if (selectedHand) {
      fileInputRef.current?.click();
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
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
  const handleGetFullReading = () => {
    if (palmImage && selectedHand && isPreviewable) {
      localStorage.setItem('palmImageUri', palmImage);
      const formData = { hand: selectedHand };
      localStorage.setItem('palmReadingFormData', JSON.stringify(formData));
      router.push('/reading');
    }
  }

  const handleShare = async () => {
    if (!previewReport) return;

    const shareData = {
      title: 'PalmReaderAI - My Reading Glimpse',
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
        >
          <div className="p-0 md:p-8">
            <RadioGroup
              onValueChange={(value: 'Left' | 'Right') => setSelectedHand(value)}
              value={selectedHand || ''}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6"
            >
              <Label htmlFor="hand-left" className={cn(
                  "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full text-center",
                  selectedHand === 'Left'
                    ? "border-primary bg-primary/10 text-foreground shadow-lg"
                    : "border-border bg-card/50 hover:bg-card/80 hover:border-accent"
                )}>
                <RadioGroupItem value="Left" id="hand-left" className="sr-only" />
                <Hand className="w-8 h-8 md:w-10 md:h-10 mb-3 text-primary" />
                <span className="font-headline text-xl md:text-2xl mb-2">Past & Potential</span>
                <span className="text-base font-normal text-muted-foreground">Explore the map you were born with.</span>
              </Label>
              <Label htmlFor="hand-right" className={cn(
                  "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full text-center",
                  selectedHand === 'Right'
                    ? "border-primary bg-primary/10 text-foreground shadow-lg"
                    : "border-border bg-card/50 hover:bg-card/80 hover:border-accent"
                )}>
                <RadioGroupItem value="Right" id="hand-right" className="sr-only" />
                <Hand className="w-8 h-8 md:w-10 md:h-10 mb-3 text-primary transform -scale-x-100" />
                <span className="font-headline text-xl md:text-2xl mb-2">Action & Future</span>
                <span className="text-base font-normal text-muted-foreground">Chart the path you are currently paving.</span>
              </Label>
            </RadioGroup>

            <motion.div
              initial={false}
              animate={{ height: selectedHand ? 'auto' : 0, opacity: selectedHand ? 1 : 0 }}
              className="overflow-hidden mt-8"
            >
              <div
                className={cn(
                  `border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-300`,
                  isDragging ? 'border-primary bg-primary/10' : 'border-border',
                  selectedHand ? 'cursor-pointer hover:border-primary/50 hover:bg-card/70' : 'cursor-not-allowed opacity-50'
                )}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={openFileDialog}
                role="button"
                aria-label="Upload palm image"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={onFileChange}
                  className="hidden"
                  accept="image/*"
                  disabled={!selectedHand}
                />
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <UploadCloud className="w-10 h-10 text-primary" />
                  <p className="font-headline text-lg font-semibold text-foreground">
                    Drag & drop your palm image here
                  </p>
                  <p className="text-sm">or click to browse files</p>
                </div>
              </div>
            </motion.div>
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
                <h3 className="font-headline text-3xl mb-4">Your Free Glimpse</h3>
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
                            <CardFooter className="flex-col sm:flex-row gap-4 flex-wrap">
                               <Button size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleGetFullReading} disabled={!isPreviewable}>
                                    Get My Full Reading <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                                <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={handleShare}>
                                    <Share2 className="mr-2 h-5 w-5" /> Share Preview
                                </Button>
                            </CardFooter>
                        ) : (
                            <CardFooter>
                                <Alert variant="destructive">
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
