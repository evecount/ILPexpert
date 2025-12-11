"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion";
import { generatePalmReadingReport } from '@/ai/flows/generate-palm-reading-report';
import { generateReadingSnippet } from '@/ai/flows/generate-reading-snippet';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, Sparkles, AlertCircle, Briefcase, Heart, Star, User, BookOpen, ArrowLeft, Printer, Copy, HandHeart, Hand, Users, Milestone, PiggyBank, Target, Mail } from "lucide-react";
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Input } from '@/components/ui/input';


const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
const dependentsOptions = ["Just myself for now", "My partner", "My children", "My family & loved ones"];
const lifeStageOptions = ["Building my career", "Starting a family", "Planning for the future", "Enjoying the fruits of my labor"];
const financialPathOptions = ["Fortifying My Foundations", "Cultivating Growth & Opportunity", "Designing My Legacy", "Engineering Financial Freedom"];
const religions = ["Christianity", "Islam", "Hinduism", "Buddhism", "Judaism", "Spiritual but not religious", "Agnostic", "Atheist", "Prefer not to say"];
const readingFocusOptions = [
    { value: "My Purpose", label: "My Purpose", icon: BookOpen },
    { value: "My Career & Ambition", label: "My Career & Ambition", icon: Briefcase },
    { value: "My Heart & Relationships", label: "My Heart & Relationships", icon: Heart },
    { value: "My Health & Wellness", label: "My Health & Wellness", icon: Star },
    { value: "My Goals & Aspirations", label: "My Goals & Aspirations", icon: Target },
];

const formSchema = z.object({
  hand: z.enum(["Left", "Right"]),
  astrologicalSign: z.string().min(1, "Please select your sign"),
  gender: z.string().min(1, "Please select your gender"),
  dependents: z.string().min(1, "Please select an option"),
  lifeStage: z.string().min(1, "Please select an option"),
  financialPath: z.string().min(1, "Please select an option"),
  religion: z.string().min(1, "Please select an option"),
  readingFocus: z.string().min(1, "Please select a focus"),
  email: z.string().email("Please enter a valid email address"),
});

type ReadingStep = 'hand' | 'sign' | 'gender' | 'dependents' | 'lifeStage' | 'financialPath' | 'religion' | 'focus' | 'email' | 'loading' | 'report';
type Snippet = { type: 'hand' | 'astrologicalSign' | 'gender' | 'dependents' | 'lifeStage' | 'financialPath' | 'religion' | 'readingFocus' | 'email', text: string };

const stepConfig = {
  hand: { next: 'sign' as ReadingStep, progress: 10, title: 'Which Hand?', icon: Hand, field: 'hand' as const },
  sign: { next: 'gender' as ReadingStep, progress: 20, title: 'Your Astrological Sign', icon: Star, field: 'astrologicalSign' as const },
  gender: { next: 'dependents' as ReadingStep, progress: 30, title: 'Your Gender', icon: User, field: 'gender' as const },
  dependents: { next: 'lifeStage' as ReadingStep, progress: 40, title: 'Who Shares Your Journey?', icon: Users, field: 'dependents' as const },
  lifeStage: { next: 'financialPath' as ReadingStep, progress: 50, title: 'Your Current Chapter', icon: Milestone, field: 'lifeStage' as const },
  financialPath: { next: 'religion' as ReadingStep, progress: 60, title: 'Your Financial Path', icon: PiggyBank, field: 'financialPath' as const },
  religion: { next: 'focus' as ReadingStep, progress: 70, title: 'Your Spirituality', icon: HandHeart, field: 'religion' as const },
  focus: { next: 'email' as ReadingStep, progress: 80, title: 'Which aspect of your life is on your mind today?', icon: Sparkles, field: 'readingFocus' as const },
  email: { next: 'loading' as ReadingStep, progress: 90, title: 'Where should we send your reading?', icon: Mail, field: 'email' as const },
  loading: { progress: 95 },
  report: { progress: 100 },
}

export default function ReadingPage() {
  const [step, setStep] = useState<ReadingStep>('hand');
  const [palmImageUri, setPalmImageUri] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSnippetLoading, setIsSnippetLoading] = useState(false);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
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
  
  const handleAISubmitError = (err: unknown, fallbackStep: ReadingStep) => {
    console.error(err);
    let errorMessage = 'An unknown error occurred.';
    if (err instanceof Error) {
      if (err.message.includes('503') || err.message.toLowerCase().includes('overloaded')) {
        errorMessage = 'Our AI mystic is currently overwhelmed with requests. Please try again in a few moments.';
      } else {
        errorMessage = `An error occurred while generating your reading. ${err.message}`;
      }
    }
    setError(errorMessage);
    toast({
      variant: 'destructive',
      title: 'Generation Failed',
      description: 'There was an issue communicating with the AI. Please try again.',
    });
    setStep(fallbackStep);
  }

  const handleSnippetAndNextStep = async (field: keyof z.infer<typeof formSchema>, value: string) => {
    if (!palmImageUri) return;

    // The new fields don't have a snippet generation logic, so we just move to the next step
    if (field === 'dependents' || field === 'lifeStage') {
      const nextStep = stepConfig[step as keyof Omit<typeof stepConfig, 'loading' | 'report' | 'email'>]?.next;
      if (nextStep) {
        setStep(nextStep);
      }
      return;
    }

    setIsSnippetLoading(true);
    try {
      const result = await generateReadingSnippet({
        palmImageUri: palmImageUri,
        contextType: field,
        contextValue: value,
      });
      setSnippets(prev => [...prev, { type: field, text: result.snippet }]);
      const nextStep = stepConfig[step as keyof Omit<typeof stepConfig, 'loading' | 'report'>]?.next;
      if (nextStep) {
        setStep(nextStep);
      }
    } catch (err) {
       handleAISubmitError(err, step as ReadingStep);
    } finally {
      setIsSnippetLoading(false);
    }
  };
  
  const onValueChange = async (field: keyof z.infer<typeof formSchema>, value: string) => {
    form.setValue(field, value);
    const isValid = await form.trigger(field);
    if(isValid) {
        if(field === 'readingFocus' || field === 'email') {
             // For focus and email, we don't auto-advance, we wait for the submit button
            const nextStep = stepConfig[step as keyof Omit<typeof stepConfig, 'loading' | 'report'>]?.next;
            if (nextStep && field === 'readingFocus') {
                setStep(nextStep);
            }
        } else {
            await handleSnippetAndNextStep(field, value);
        }
    }
  };

  const handlePreviousStep = () => {
    // We need to know if the previous step generated a snippet or not to pop from the array
    const goBack = (prevStep: ReadingStep, popSnippet: boolean) => {
        if (popSnippet) {
             setSnippets(prev => prev.slice(0, prev.length -1));
        }
        setStep(prevStep);
    }

    if (step === 'sign') goBack('hand', true);
    if (step === 'gender') goBack('sign', true);
    if (step === 'dependents') goBack('gender', true);
    if (step === 'lifeStage') goBack('dependents', false);
    if (step === 'financialPath') goBack('lifeStage', false);
    if (step === 'religion') goBack('financialPath', true);
    if (step === 'focus') goBack('religion', true);
    if (step === 'email') goBack('focus', true);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const isEmailValid = await form.trigger('email');
    if(!isEmailValid || !palmImageUri) return;

    setIsSnippetLoading(true);
    try {
        const result = await generateReadingSnippet({ palmImageUri, contextType: 'email', contextValue: values.email });
        setSnippets(prev => [...prev, { type: 'email', text: result.snippet }]);
        setStep('loading');
        setError(null);
        const todaysDate = new Date();
        const reportInput = {
            palmImageUri: palmImageUri,
            hand: values.hand,
            astrologicalSign: values.astrologicalSign,
            gender: values.gender,
            dependents: values.dependents,
            lifeStage: values.lifeStage,
            financialPath: values.financialPath,
            religion: values.religion,
            readingFocus: values.readingFocus,
            email: values.email,
            planetaryPositions: `Current Date: ${todaysDate.toDateString()}. Mars in Aries, Venus in Taurus.`,
            retrogrades: "Mercury in Retrograde",
        };
        const reportResult = await generatePalmReadingReport(reportInput);
        setFullReport(reportResult.report);
        setStep('report');
    } catch (err) {
      handleAISubmitError(err, 'email');
    } finally {
        setIsSnippetLoading(false);
    }
  }

  const handlePrint = () => {
    window.print();
  }

  const handleCopy = () => {
    if (fullReport) {
      navigator.clipboard.writeText(fullReport);
      toast({
        title: "Copied to Clipboard",
        description: "Your reading has been copied.",
      });
    }
  }

  const renderFormStep = (currentStep: ReadingStep) => {
    if (currentStep === 'report' || currentStep === 'loading') return null;

    const config = stepConfig[currentStep as keyof Omit<typeof stepConfig, 'loading' | 'report'>];
    const currentSnippet = snippets.find(s => s.type === config.field);

    const renderField = () => {
      switch(currentStep) {
        case 'hand':
          return <FormField
            control={form.control}
            name="hand"
            render={({ field }) => (
            <FormItem>
                <RadioGroup onValueChange={(value) => onValueChange('hand', value)} defaultValue={field.value} className="flex gap-4">
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="Left" />
                    </FormControl>
                    <FormLabel className="font-normal text-lg">
                      Left Hand
                    </FormLabel>
                  </FormItem>
                   <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="Right" />
                    </FormControl>
                    <FormLabel className="font-normal text-lg">
                      Right Hand
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'sign':
          return <FormField
            control={form.control}
            name="astrologicalSign"
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={(value) => onValueChange('astrologicalSign', value)} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select your sign..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {astrologicalSigns.map(sign => <SelectItem key={sign} value={sign}>{sign}</SelectItem>)}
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
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={(value) => onValueChange('gender', value)} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select your gender..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {genders.map(gender => <SelectItem key={gender} value={gender}>{gender}</SelectItem>)}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'dependents':
            return <FormField
            control={form.control}
            name="dependents"
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={(value) => onValueChange('dependents', value)} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select an answer..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {dependentsOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'lifeStage':
            return <FormField
            control={form.control}
            name="lifeStage"
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={(value) => onValueChange('lifeStage', value)} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select an answer..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {lifeStageOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'financialPath':
            return <FormField
            control={form.control}
            name="financialPath"
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={(value) => onValueChange('financialPath', value)} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select an answer..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {financialPathOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
          />
        case 'religion':
          return <FormField
            control={form.control}
            name="religion"
            render={({ field }) => (
            <FormItem>
                <Select onValueChange={(value) => onValueChange('religion', value)} defaultValue={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select your belief system..." />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {religions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}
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
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={(value) => onValueChange('readingFocus', value)} defaultValue={field.value}>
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
        case 'email':
          return <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
            <FormItem>
                <Input {...field} placeholder="your.email@example.com" />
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
           {currentSnippet && (
            <CardDescription className="italic text-primary">
              <Sparkles className="inline-block h-4 w-4 mr-1" />
              {currentSnippet.text}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {isSnippetLoading ? (
             <div className="flex items-center gap-2 text-muted-foreground"><LoaderCircle className="w-4 h-4 animate-spin" /> Fetching insight...</div>
          ) : renderField()}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handlePreviousStep} disabled={currentStep === 'hand' || isSnippetLoading}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          {currentStep === 'email' && (
             <Button onClick={form.handleSubmit(onSubmit)} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isSnippetLoading}>Generate My Daily Reading</Button>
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
               <CardFooter className="flex-col sm:flex-row gap-4 p-8 justify-center border-t">
                  <Button onClick={handleCopy} variant="outline">
                    <Copy className="mr-2 h-4 w-4" /> Copy Report
                  </Button>
                  <Button onClick={handlePrint} variant="outline">
                    <Printer className="mr-2 h-4 w-4" /> Print / Save PDF
                  </Button>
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
                <Progress value={stepConfig[step as keyof Omit<typeof stepConfig, 'loading' | 'report'>].progress} className="h-1 rounded-none" />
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
