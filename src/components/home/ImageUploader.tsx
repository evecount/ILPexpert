
"use client";

import { useState, useRef, type DragEvent, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { generateReadingPreview } from '@/ai/flows/generate-reading-preview';
import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { GlowingCard } from '@/components/ui/glowing-card';
import { useToast } from '@/hooks/use-toast';
import { Hand, Sparkles, X, LoaderCircle, ArrowRight, Share2, AlertTriangle, Map, Route, Camera, Upload, Video } from 'lucide-react';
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
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
        if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
        }
    }
  }, [toast]);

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
          console.error("AI Preview Generation Failed:", aiError);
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

  const startCountdownAndScan = (hand: 'Left' | 'Right') => {
    if (!videoRef.current || !canvasRef.current || !hasCameraPermission || !isCameraReady) {
       toast({
            variant: "destructive",
            title: "Camera Not Ready",
            description: "Could not scan palm. Please ensure camera permissions are enabled and the video feed is active."
        });
        return;
    }

    setCountdown(5);

    countdownIntervalRef.current = setInterval(() => {
        setCountdown(prev => {
            if (prev === null || prev <= 1) {
                if (countdownIntervalRef.current) {
                    clearInterval(countdownIntervalRef.current);
                }
                captureImage(hand);
                return null;
            }
            return prev - 1;
        });
    }, 1000);
  }

  const captureImage = (hand: 'Left' | 'Right') => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg');
            generatePreviewForImage(dataUrl, hand);
        }
    }
  };


  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>, hand: 'Left' | 'Right') => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file, hand);
    }
  };

  const openFileDialog = (hand: 'Left' | 'Right') => {
    setSelectedHand(hand);
    const input = document.getElementById(`file-input-${hand}`) as HTMLInputElement;
    input?.click();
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
      localStorage.removeItem('fullReport'); // CRITICAL: Clear stale data
      localStorage.setItem('palmImageUri', palmImage);
      const formData = { hand: selectedHand };
      localStorage.setItem('palmReadingFormData', JSON.stringify(formData));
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
      <canvas ref={canvasRef} className="hidden" />
      <AnimatePresence mode="wait">
      {!imagePreview ? (
        <motion.div
          key="selection"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="p-0 md:p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="relative col-span-1 md:col-span-2 rounded-lg border-2 border-primary/20 p-4 bg-card/50 overflow-hidden">
                <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline onCanPlay={() => setIsCameraReady(true)} />
                 <AnimatePresence>
                  {countdown !== null && (
                    <motion.div
                      key="countdown"
                      initial={{ opacity: 0, scale: 2 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      className="absolute inset-0 flex items-center justify-center bg-black/50"
                    >
                      <span className="text-white text-9xl font-bold drop-shadow-lg">{countdown}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                 {hasCameraPermission === null && (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-muted/30 rounded-md">
                        <LoaderCircle className="w-8 h-8 animate-spin text-primary"/>
                        <p className="mt-2 text-muted-foreground">Waking up the camera...</p>
                    </div>
                )}
                 {hasCameraPermission === false && (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center">
                        <Alert variant="destructive" className="text-center">
                            <Camera className="h-8 w-8 mb-4 mx-auto"/>
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please allow camera access in your browser settings to use the live scan feature. You can still upload a photo.
                            </AlertDescription>
                        </Alert>
                    </div>
                 )}
                 {hasCameraPermission && !isCameraReady && (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm">
                        <LoaderCircle className="w-8 h-8 animate-spin text-primary"/>
                        <p className="mt-2 text-white/80">Initializing video stream...</p>
                    </div>
                 )}
            </div>

            <Button size="lg" variant="outline" onClick={() => startCountdownAndScan('Left')} disabled={!isCameraReady || countdown !== null}>
                <Video className="w-6 h-6" />
                Scan Left Hand
            </Button>
            <Button size="lg" variant="outline" onClick={() => startCountdownAndScan('Right')} disabled={!isCameraReady || countdown !== null}>
                 <Video className="w-6 h-6" />
                Scan Right Hand
            </Button>
            
             <div className="col-span-1 md:col-span-2 text-center text-muted-foreground flex items-center gap-4">
                <div className="flex-grow border-t border-border"></div>
                <span className="shrink-0">Or Upload a Photo</span>
                <div className="flex-grow border-t border-border"></div>
             </div>

              <input type="file" id="file-input-Left" name="file-input-Left" className="hidden" accept="image/*" onChange={(e) => onFileChange(e, 'Left')} />
              <input type="file" id="file-input-Right" name="file-input-Right" className="hidden" accept="image/*" onChange={(e) => onFileChange(e, 'Right')} />

              <Label htmlFor="file-input-Left" className={cn(
                  "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full text-center",
                  "border-border bg-card/50 hover:bg-card/80 hover:border-accent"
                )}>
                <Upload className="w-8 h-8 md:w-10 md:h-10 mb-3 text-primary" />
                <span className="font-headline text-xl md:text-2xl mb-2">Upload Left Hand</span>
                <span className="text-base font-normal text-muted-foreground">The map you were born with.</span>
              </Label>
              <Label htmlFor="file-input-Right" className={cn(
                  "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full text-center",
                  "border-border bg-card/50 hover:bg-card/80 hover:border-accent"
                )}>
                <Upload className="w-8 h-8 md:w-10 md:h-10 mb-3 text-primary" />
                <span className="font-headline text-xl md:text-2xl mb-2">Upload Right Hand</span>
                <span className="text-base font-normal text-muted-foreground">The path you are paving.</span>
              </Label>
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

    