"use client";

import { useState, useRef, type DragEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { generateReadingPreview } from '@/ai/flows/generate-reading-preview';
import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { GlowingCard } from '@/components/ui/glowing-card';
import { useToast } from '@/hooks/use-toast';
import { Hand, Sparkles, UploadCloud, X, LoaderCircle, ArrowRight, Share2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function ImageUploader() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [palmImage, setPalmImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<string | null>(null);
  const [isPreviewable, setIsPreviewable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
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
    setError(null);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const originalDataUrl = e.target?.result as string;
      
      try {
        const processedDataUrl = await processImage(originalDataUrl);
        setImagePreview(processedDataUrl);
        
        setIsLoading(true);
        setPreviewReport(null);
        setIsPreviewable(false);

        const result = await generateReadingPreview({ palmImage: processedDataUrl });
        
        setPreviewReport(result.report);
        setIsPreviewable(result.isPreviewable);
        
        if (result.isPreviewable) {
          setPalmImage(processedDataUrl);
        } else {
          setPalmImage(null);
        }
        
      } catch (err) {
        console.error(err);
        let errorMessage = 'An unknown error occurred.';
        if (err instanceof Error) {
          if (err.message.includes('503') || err.message.toLowerCase().includes('overloaded')) {
            errorMessage = 'Our AI mystic is currently overwhelmed with requests. Please try again in a few moments.';
          } else {
            errorMessage = `Failed to generate preview. ${err.message}`;
          }
        }
        setError(errorMessage);
        toast({
          variant: 'destructive',
          title: 'Analysis Failed',
          description: 'There was an issue preparing your image or generating the preview.',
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
    setIsDragging(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const resetUploader = () => {
    setImagePreview(null);
    setPalmImage(null);
    setPreviewReport(null);
    setError(null);
    setIsLoading(false);
    setIsPreviewable(false);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
  const handleGetFullReading = () => {
    if (palmImage) {
      localStorage.setItem('palmImageUri', palmImage);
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
        // This can happen if the user cancels the share dialog, so we can safely ignore it.
        console.log('Share was cancelled or failed', error);
      }
    } else {
      // Fallback for browsers that don't support the Web Share API (e.g., most desktop browsers)
      navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      toast({
        title: 'Copied to Clipboard!',
        description: 'Your reading preview is ready to paste and share.',
      });
    }
  };

  return (
    <div className="w-full">
      {!imagePreview && (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-300 ${isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50 hover:bg-muted'}`}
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
          />
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <UploadCloud className="w-12 h-12 text-primary" />
            <p className="font-headline text-xl font-semibold text-foreground">
              Drag & drop your palm image here
            </p>
            <p>or click to browse files</p>
            <p className="text-sm mt-2 font-semibold">Tip: For the best reading, take a clear photo with your fingers pointing up to the sky!</p>
            <Button variant="outline" className="mt-2 pointer-events-none">
                <Hand className="mr-2 h-4 w-4" />
                Choose a File
            </Button>
          </div>
        </div>
      )}

      {imagePreview && (
        <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-full md:w-1/3">
                <h3 className="font-headline text-2xl mb-4">Your Palm</h3>
                <div className="relative aspect-square w-full max-w-sm mx-auto rounded-lg overflow-hidden shadow-lg border-2 border-primary/20">
                    <Image
                    src={imagePreview}
                    alt="Palm preview"
                    fill
                    className="object-cover"
                    />
                    <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 rounded-full h-8 w-8 z-10"
                    onClick={resetUploader}
                    >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove image</span>
                    </Button>
                </div>
            </div>

            <div className="w-full md:w-2/3">
                <h3 className="font-headline text-2xl mb-4">Your Free Glimpse</h3>
                {isLoading && (
                    <div className="flex items-center justify-center p-12 text-center border rounded-lg bg-muted/50">
                        <div className="flex flex-col items-center gap-4">
                            <LoaderCircle className="w-10 h-10 animate-spin text-primary" />
                            <p className="text-muted-foreground">Our AI mystic is gazing into your palm...</p>
                        </div>
                    </div>
                )}
                {error && (
                    <Alert variant="destructive">
                        <Sparkles className="h-4 w-4" />
                        <AlertTitle>An Error Occurred</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                {previewReport && (
                    <GlowingCard>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <Sparkles className="w-6 h-6 text-accent"/>
                                <CardTitle className="font-headline text-2xl">A Peek into Your Destiny</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg leading-relaxed">{previewReport}</p>
                        </CardContent>
                        <CardFooter className="flex-col sm:flex-row gap-2">
                           <Button size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleGetFullReading} disabled={!isPreviewable}>
                                Get My Full Reading <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={handleShare}>
                                <Share2 className="mr-2 h-5 w-5" /> Share Preview
                            </Button>
                        </CardFooter>
                    </GlowingCard>
                )}
            </div>
        </div>
      )}
    </div>
  );
}
