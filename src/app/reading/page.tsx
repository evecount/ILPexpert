"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion";
import { generatePalmReadingReport } from '@/ai/flows/generate-palm-reading-report';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, Sparkles, AlertCircle, Briefcase, Heart, Star, User, BookOpen, ArrowLeft } from "lucide-react";
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";


const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
const readingFocusOptions = [
    { value: "General Life Path", label: "General Life Path", icon: BookOpen },
    { value: "Career & Work", label: "Career & Work", icon: Briefcase },
    { value: "Love & Relationships", label: "Love & Relationships", icon: Heart },
];

const formSchema = z.object({
  astrologicalSign: z.string().optional(),
  gender: z.string().optional(),
  readingFocus: z.string().optional(),
});

type ReadingStep = 'sign' | 'gender' | 'focus' | 'loading' | 'report';

const stepConfig = {
  sign: { next: 'gender' as ReadingStep, progress: 25, title: 'Your Astrological Sign', icon: Star },
  gender: { next: 'focus' as ReadingStep, progress: 50, title: 'Your Gender', icon: User },
  focus: { next: 'loading' as ReadingStep, progress: 75, title: 'Reading Focus', icon: Sparkles },
  loading: { progress: 90 },
  report: { progress: 100 },
}

export default function ReadingPage() {
  const [step, setStep] = useState<ReadingStep>('sign');
  const [palmImageUri, setPalmImageUri] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  useEffect(() => {
    const storedImage = localStorage.getItem('palmImageUri');
    if (!storedImage) {
      toast({
        variant: "destructive",
        title: "No Image Found",
        description: "Please upload a palm image first.",
      });
      router.push('/');
    } else {
      setPalmImageUri(storedImage);
    }
  }, [router, toast]);
  
  const handleNextStep = async () => {
    let isValid = false;
    if (step === 'sign') isValid = await form.trigger('astrologicalSign');
    if (step === 'gender') isValid = await form.trigger('gender');
    if (step === 'focus') isValid = await form.trigger('readingFocus');

    if(isValid) {
      const nextStep = stepConfig[step as keyof typeof stepConfig]?.next;
      if (nextStep) {
        setStep(nextStep);
      }
    }
  };

  const handlePreviousStep = () => {
    if (step === 'gender') setStep('sign');
    if (step === 'focus') setStep('gender');
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const isFocusValid = await form.trigger('readingFocus');
    if(!isFocusValid) return;

    if (!palmImageUri) {
        setError("Palm image is missing. Please go back and upload it again.");
        return;
    }
    
    setStep('loading');
    setError(null);

    try {
      const todaysDate = new Date();
      const input = {
        palmImageUri: palmImageUri,
        astrologicalSign: values.astrologicalSign!,
        gender: values.gender!,
        readingFocus: values.readingFocus!,
        planetaryPositions: `Current Date: ${todaysDate.toDateString()}. Mars in Aries, Venus in Taurus.`, // Placeholder
        retrogrades: "Mercury in Retrograde", // Placeholder
      };
      const result = await generatePalmReadingReport(input);
      setFullReport(result.report);
      setStep('report');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate the report. ${errorMessage}`);
      toast({
        variant: 'destructive',
        title: 'Report Generation Failed',
        description: `There was an issue generating your report. Please try again.`,
      });
      setStep('focus'); // Go back to the last form step on error
    }
  }

  const renderFormStep = (currentStep: ReadingStep) => {
    if (currentStep === 'report' || currentStep === 'loading') return null;

    const config = stepConfig[currentStep];

    const renderField = () => {
      switch(currentStep) {
        case 'sign':
          return <FormField
            control={form.control}
            name="astrologicalSign"
            rules={{ required: "Please select your sign" }}
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select your sign..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {astrologicalSigns.map(sign => (
                    <SelectItem key={sign} value={sign}>{sign}</SelectItem>
                    ))}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'gender':
          return <FormField
            control={form.control}
            name="gender"
            rules={{ required: "Please select your gender" }}
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select your gender..." />
                    </Trigger>
                </FormControl>
                <SelectContent>
                    {genders.map(gender => (
                    <SelectItem key={gender} value={gender}>{gender}</SelectItem>
                    ))}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'focus':
          return <FormField
            control={form.control}
            name="readingFocus"
            rules={{ required: "Please select a focus" }}
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a focus..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {readingFocusOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                            <opt.icon className="h-4 w-4 text-muted-foreground" />
                            <span>{opt.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        default: return null;
      }
    }
    
    return (
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <config.icon className="h-6 w-6 text-accent" />
            <CardTitle className="font-headline text-3xl">{config.title}</CardTitle>
          </div>
          <CardDescription>Just a few more details for a more accurate reading.</CardDescription>
        </CardHeader>
        <CardContent>
          {renderField()}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handlePreviousStep} disabled={currentStep === 'sign'}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          {currentStep === 'focus' ? (
             <Button onClick={() => form.handleSubmit(onSubmit)()} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">Generate My Daily Reading</Button>
          ) : (
            <Button onClick={handleNextStep}>Next</Button>
          )}
        </CardFooter>
      </motion.div>
    );
  }

  const renderContent = () => {
    switch (step) {
      case 'loading':
        return (
          <div className="flex flex-col items-center gap-6 p-12 text-center">
            <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
            <h2 className="font-headline text-3xl">Conjuring Your Reading...</h2>
            <p className="text-muted-foreground max-w-md">The celestial energies are aligning. Our AI mystic is weaving together the threads of your past, present, and future from your palm and the stars.</p>
             <Progress value={stepConfig[step].progress} className="w-[60%]" />
          </div>
        );
      case 'report':
        return (
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.5}}>
            <Card className="w-full max-w-4xl mx-auto shadow-2xl">
              <CardHeader className="text-center bg-muted/30 p-8 rounded-t-lg">
                  <Sparkles className="w-12 h-12 mx-auto text-accent mb-4"/>
                  <CardTitle className="font-headline text-4xl">Your Daily Reading</CardTitle>
                  <CardDescription className="text-lg">An in-depth analysis of your life-path, personality, and potential for today.</CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="prose prose-lg dark:prose-invert max-w-none text-foreground/90 whitespace-pre-wrap font-body">
                  {fullReport}
                </div>
              </CardContent>
               <CardFooter className="p-8 justify-center">
                  <Button onClick={() => router.push('/')}>Get Another Reading Tomorrow</Button>
              </CardFooter>
            </Card>
          </motion.div>
        );
      default: // All form steps
        return (
            <Card className="w-full max-w-lg mx-auto shadow-2xl overflow-hidden">
                <div className="flex">
                    <div className="w-1/3 bg-muted/30 p-8 hidden md:flex flex-col items-center justify-center">
                        {palmImageUri && (
                            <Image src={palmImageUri} alt="Your palm" width={150} height={150} className="rounded-lg mx-auto border-2 shadow-md" />
                        )}
                        <p className="font-semibold text-center mt-4">Your Palm</p>
                    </div>
                    <div className="w-full md:w-2/3">
                        <Form {...form}>
                            <AnimatePresence mode="wait">
                                {renderFormStep(step)}
                            </AnimatePresence>
                        </Form>
                    </div>
                </div>
                <Progress value={stepConfig[step].progress} className="h-1 rounded-none" />
            </Card>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        {error && (
            <div className="max-w-2xl mx-auto mb-8">
                <div className="bg-destructive/10 border-l-4 border-destructive text-destructive-foreground p-4" role="alert">
                    <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 mr-2" />
                        <p className="font-bold">Error</p>
                    </div>
                    <p>{error}</p>
                </div>
            </div>
        )}
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
}
