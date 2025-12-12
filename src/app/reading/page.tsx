
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useForm as useSubForm } from "react-hook-form"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion";
import { generatePalmReadingReport } from '@/ai/flows/generate-palm-reading-report';
import { generateReadingSnippet, type GenerateReadingSnippetInput } from '@/ai/flows/generate-reading-snippet';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GlowingCard } from "@/components/ui/glowing-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, Sparkles, AlertCircle, Briefcase, Heart, Star, User, BookOpen, Printer, Copy, HandHeart, Users, Milestone, PiggyBank, Target, Mail, Activity, CheckCircle, Phone, PawPrint, RefreshCcw, ShieldQuestion, Check, Send, LogIn } from "lucide-react";
import Header from '@/components/layout/Header';
import Image from 'next/image';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from '@/lib/utils';
import { useAuth, useFirebase, useUser } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import ForesightIcon from '@/components/ui/foresight-icon';
import { initiateAnonymousSignIn, linkAnonymousUserWithEmail } from '@/firebase/non-blocking-login';
import LiveDateTime from '@/components/home/LiveDateTime';


const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const generateZodiacYears = () => {
  const currentYear = new Date().getFullYear();
  const zodiacs = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
  const years = [];
  const startYear = currentYear - 18;
  for (let i = 0; i < 82; i++) {
    const year = startYear - i;
    const zodiacIndex = (year - 1924) % 12;
    const zodiac = zodiacs[zodiacIndex < 0 ? zodiacIndex + 12 : zodiacIndex];
    years.push({ label: `${zodiac} - ${year}`, value: `${zodiac} - ${year}` });
  }
  return years;
};

const birthYearSignOptions = generateZodiacYears();

const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
const dependentsOptions = ["Just myself for now", "My partner", "My children", "My family & loved ones"];
const lifeStageOptions = ["Building my career", "Starting a family", "Planning for the future", "Enjoying the fruits of my labor"];
const financialPathOptions = ["Fortifying My Foundations", "Cultivating Growth & Opportunity", "Designing My Legacy", "Engineering Financial Freedom"];
const financialStyleOptions = ["The Steady Guardian (I prioritize safety and stability)", "The Balanced Builder (I'm comfortable with moderate risk for steady growth)", "The Daring Pioneer (I embrace higher risks for greater potential returns)"];
const religions = ["Christianity", "Islam", "Hinduism", "Buddhism", "Judaism", "Spiritual but not religious", "Agnostic", "Atheist", "Prefer not to say"];
const readingFocusOptions = [
    { value: "My Purpose", label: "My Purpose", icon: BookOpen },
    { value: "My Career & Ambition", label: "My Career & Ambition", icon: Briefcase },
    { value: "My Heart & Relationships", label: "My Heart & Relationships", icon: Heart },
    { value: "My Health & Wellness", label: "My Health & Wellness", icon: Activity },
    { value: "My Goals & Aspirations", label: "My Goals & Aspirations", icon: Target },
];

const readingFormSchema = z.object({
  hand: z.enum(["Left", "Right"]),
  astrologicalSign: z.string().min(1, "Please select your astrological sign."),
  birthYearSign: z.string().min(1, "Please select your birth year and sign."),
  gender: z.string().min(1, "Please select your gender."),
  dependents: z.string().optional(),
  lifeStage: z.string().optional(),
  financialPath: z.string().optional(),
  financialStyle: z.string().optional(),
  religion: z.string().optional(),
  readingFocus: z.string().min(1, "Please select a focus for your reading."),
});

const submissionFormSchema = z.object({
  name: z.string().optional(),
  email: z.string().email("Please enter a valid email address."),
  phoneNumber: z.string().optional(),
  consentToCall: z.boolean().optional(),
  consentToPolicy: z.boolean().refine(val => val === true, {
    message: "You must agree to the terms to save your report.",
  }),
});


type ReadingStep = 'sign' | 'birthYearSign' | 'gender' | 'dependents' | 'lifeStage' | 'financialPath' | 'financialStyle' | 'religion' | 'focus';

const leftHandSteps: ReadingStep[] = ['sign', 'birthYearSign', 'gender', 'lifeStage', 'religion', 'focus'];
const rightHandSteps: ReadingStep[] = ['sign', 'birthYearSign', 'gender', 'dependents', 'financialPath', 'financialStyle', 'focus'];

const stepConfig: Record<ReadingStep, { title: string; icon: React.ElementType; field: keyof z.infer<typeof readingFormSchema> }> = {
  sign: { title: 'Your Astrological Sign', icon: Star, field: 'astrologicalSign' },
  birthYearSign: { title: 'Your Birth Year & Sign', icon: PawPrint, field: 'birthYearSign' },
  gender: { title: 'Your Gender', icon: User, field: 'gender' },
  dependents: { title: 'Who Shares Your Journey?', icon: Users, field: 'dependents' },
  lifeStage: { title: 'Your Current Chapter', icon: Milestone, field: 'lifeStage' },
  financialPath: { title: 'Your Path to Abundance', icon: PiggyBank, field: 'financialPath' },
  financialStyle: { title: 'Your Approach to Fortune', icon: ShieldQuestion, field: 'financialStyle' },
  religion: { title: 'Your Spirituality', icon: HandHeart, field: 'religion' },
  focus: { title: 'Aspect to Focus On', icon: Sparkles, field: 'readingFocus' },
};

const AnimatedWords = () => {
    const words = ["Fortune", "Foresight", "Fortitude"];
    
    return (
        <div className="relative w-48 h-48 flex items-center justify-center">
             <ForesightIcon className="h-24 w-24" />
             {words.map((word, i) => (
                <motion.div
                    key={word}
                    className="absolute font-headline text-lg"
                    initial={{ opacity: 0, x: 0, y: 0 }}
                    animate={{
                        opacity: [0, 1, 1, 0, 0],
                        x: [0, (i - 1) * 80, (i - 1.5) * 50, (i - 1) * -80, 0],
                        y: [0, (i - 1.5) * -70, (i - 1) * 60, (i - 1.5) * 50, 0],
                    }}
                    transition={{
                        duration: 8,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatType: "loop",
                        delay: i * 2,
                    }}
                >
                    {word}
                </motion.div>
            ))}
        </div>
    );
};

const parseMarkdown = (markdown: string, readingFocus: string) => {
  if (!markdown) return '';

  const sponsoredMarker = '<div class="sponsored-section">';
  const [mainContent, sponsoredContent] = markdown.split(sponsoredMarker);
  
  const escapedFocus = readingFocus.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const focusRegex = new RegExp(`(${escapedFocus})`, 'gi');

  const formattedMainContent = mainContent
    .replace(/^### (.*$)/gim, '<h3 class="text-2xl font-bold mt-6 mb-3 text-primary/90">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-3xl font-bold mt-8 mb-4">$1</h2>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-accent">$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(focusRegex, '<strong class="text-accent">$1</strong>')
    .replace(/\n/g, '<br />');

  if (sponsoredContent) {
    const formattedSponsoredContent = sponsoredMarker + sponsoredContent
      .replace(/---/g, '<hr class="border-border/50 my-6" />')
      .replace(/^### (.*$)/gim, '<h3 class="text-2xl font-bold mt-6 mb-3 text-primary/90">$1</h3>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-accent">$1</strong>')
      .replace(/\n/g, '<br />');
    return formattedMainContent + formattedSponsoredContent;
  }

  return formattedMainContent;
};


export default function ReadingPage() {
  const [steps, setSteps] = useState<ReadingStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [palmImageUri, setPalmImageUri] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [snippet, setSnippet] = useState<string | null>(null);
  const [isSnippetLoading, setIsSnippetLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExistingUserPrompt, setShowExistingUserPrompt] = useState(false);
  const [view, setView] = useState<'form' | 'loading' | 'report'>('form');
  const [showForesightModal, setShowForesightModal] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, auth } = useFirebase();
  const { user, isUserLoading } = useUser();


  const form = useForm<z.infer<typeof readingFormSchema>>({
    resolver: zodResolver(readingFormSchema),
    defaultValues: {
      hand: undefined,
      astrologicalSign: "",
      birthYearSign: "",
      gender: "",
      readingFocus: "",
    },
  });

  const subForm = useForm<z.infer<typeof submissionFormSchema>>({
    resolver: zodResolver(submissionFormSchema),
    defaultValues: {
      name: "",
      email: "",
      consentToCall: false,
      consentToPolicy: false,
    },
  });
  
  const advanceStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const proceedToReport = async (values: z.infer<typeof readingFormSchema>) => {
    setShowForesightModal(false);
    if (!palmImageUri) {
        toast({ variant: "destructive", title: "Missing Image", description: "Could not generate report." });
        return;
    }
    
    setIsGenerating(true);
    setView('loading');
    setError(null);

    try {
        const reportInput = {
            ...values,
            palmImageUri: palmImageUri,
        };
        
        const reportResult = await generatePalmReadingReport(reportInput);
        setFullReport(reportResult.report);
        setView('report');

    } catch (err) {
        console.error("AI Report Generation Failed:", err);
        let errorMessage = 'An unknown error occurred.';
        if (err instanceof Error) {
            if (err.message.includes('503') || err.message.toLowerCase().includes('overloaded') || err.message.includes('429')) {
                errorMessage = 'The threads of destiny are tangled right now. Please try again in a few moments.';
            } else {
                errorMessage = `An error occurred while weaving your reading. Please try again.`;
            }
        }
        setError(errorMessage);
        setView('form'); // Go back to form view on error
    } finally {
        setIsGenerating(false);
    }
  };


  const generateSnippet = useCallback(async (field: keyof z.infer<typeof readingFormSchema>, value: string | boolean) => {
    if (!palmImageUri || value === '' || value === undefined) {
      return;
    }
    
    setIsSnippetLoading(true);
    setSnippet(null);

    const isLastQuestion = currentStepIndex === steps.length - 1;
    const stepEnum = Object.keys(stepConfig).find(key => {
        const configField = stepConfig[key as ReadingStep].field;
        return Array.isArray(configField) ? configField.includes(field) : configField === field;
    }) as ReadingStep | undefined;
    
    if (isLastQuestion && stepEnum === steps[steps.length - 1]) {
        setShowForesightModal(true);
        setIsSnippetLoading(false);
        return; 
    }
    
    if (!stepEnum) {
      advanceStep();
      setIsSnippetLoading(false);
      return;
    }


    const journeySoFar = form.getValues();
    const input: GenerateReadingSnippetInput = {
        palmImageUri: palmImageUri,
        newlyAddedContext: {
            type: stepEnum,
            value: String(value),
        },
        journeySoFar: {
            hand: journeySoFar.hand,
            astrologicalSign: journeySoFar.astrologicalSign,
            birthYearSign: journeySoFar.birthYearSign,
            gender: journeySoFar.gender,
            dependents: journeySoFar.dependents,
            lifeStage: journeySoFar.lifeStage,
            financialPath: journeySoFar.financialPath,
            financialStyle: journeySoFar.financialStyle,
            religion: journeySoFar.religion,
            readingFocus: journeySoFar.readingFocus,
        }
    };
    
    try {
        const result = await generateReadingSnippet(input);
        setSnippet(result.snippet);
    } catch (err) {
        console.error("Snippet generation failed:", err);
        setSnippet("A fascinating detail, adding more depth to your reading.");
    } finally {
        setIsSnippetLoading(false);
        advanceStep();
    }
  }, [palmImageUri, form, steps, currentStepIndex]);

  useEffect(() => {
    if (auth && !user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);


  useEffect(() => {
    const storedImage = localStorage.getItem('palmImageUri');
    const storedReport = localStorage.getItem('fullReport');
    const storedFormData = localStorage.getItem('palmReadingFormData');

    if (storedReport && storedFormData) {
        try {
            setFullReport(storedReport);
            const data = JSON.parse(storedFormData);
            form.reset(data);
            setView('report');
        } catch (e) {
            localStorage.clear();
            router.push('/');
        }
        return;
    }

    if (!storedImage) {
      router.push('/');
      return;
    } 
    setPalmImageUri(storedImage);

    if (storedFormData) {
        try {
            const data = JSON.parse(storedFormData);
            const hand = data.hand;
            
            if (!hand) {
              router.push('/');
              return;
            }
            
            form.reset(data);

            const activeSteps = hand === 'Left' ? leftHandSteps : rightHandSteps;
            setSteps(activeSteps);
            
            let lastAnsweredStepIndex = -1;
            for(let i = 0; i < activeSteps.length; i++) {
                const step = activeSteps[i];
                const config = stepConfig[step];
                const field = config.field;
                
                const value = data[field as keyof typeof data];
                if (value) {
                    lastAnsweredStepIndex = i;
                } else {
                    break;
                }
            }
            
            if (lastAnsweredStepIndex < activeSteps.length - 1) {
                setCurrentStepIndex(lastAnsweredStepIndex + 1);
            } else {
                 setCurrentStepIndex(activeSteps.length);
            }
        } catch (e) {
            console.error("Failed to parse saved form data", e);
            localStorage.removeItem('palmReadingFormData');
            router.push('/');
        }
    } else {
       router.push('/');
    }
  }, [form, router]);

  useEffect(() => {
    if (fullReport) {
      localStorage.setItem('fullReport', fullReport);
    }
  }, [fullReport]);


  const handleValueChange = (field: keyof z.infer<typeof readingFormSchema>, value: string | boolean) => {
    if (value === '' || value === undefined) return;
    
    // @ts-ignore
    form.setValue(field, value, { shouldValidate: true });
    localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues()));
    
    generateSnippet(field, value);
  };
  
  async function onFinalSubmit(submissionValues: z.infer<typeof submissionFormSchema>) {
    if (!auth) {
      toast({ variant: "destructive", title: "Authentication service not available." });
      return;
    }
    
    setIsSubmitting(true);
    setShowExistingUserPrompt(false);

    try {
      await linkAnonymousUserWithEmail(auth, submissionValues.email);
      // If linkAnonymousUserWithEmail succeeds, an onAuthStateChanged event will fire.
      // We can then proceed with saving the data under the now-permanent user.
      saveReadingData(submissionValues);
    } catch (error: any) {
      if (error.name === 'ExistingUserError') {
        // This is our custom error. Show the sign-in prompt.
        setShowExistingUserPrompt(true);
      } else {
        toast({
          variant: "destructive",
          title: "Could Not Save Profile",
          description: error.message || "An unexpected error occurred during signup.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const saveReadingData = (submissionValues: z.infer<typeof submissionFormSchema>) => {
    const readingValues = form.getValues();
    const finalUserId = auth?.currentUser?.uid;

    if (!finalUserId || !firestore) {
      toast({
        variant: "destructive",
        title: "Incomplete Information",
        description: "Could not save reading. Your session may have expired.",
      });
      setIsSubmitting(false);
      return;
    }

    const submissionData = {
      ...readingValues,
      ...submissionValues,
      userId: finalUserId,
      submittedAt: serverTimestamp(),
    };

    const readingsCollection = collection(firestore, 'users', finalUserId, 'readings');
    addDocumentNonBlocking(readingsCollection, submissionData);
    
    setIsSubmitting(false);
    toast({
      title: "Report Saved!",
      description: "A copy of your reading has been saved to your profile.",
    });
    
    subForm.reset(submissionValues, { keepValues: true });
  };
  
  // This effect runs when the user changes, such as after a successful login.
  // If the form has been submitted and we now have a non-anonymous user, save the data.
  useEffect(() => {
    if (subForm.formState.isSubmitSuccessful && user && !user.isAnonymous) {
      saveReadingData(subForm.getValues());
    }
  }, [user, subForm.formState.isSubmitSuccessful]);


  const handlePrint = () => window.print();

  const handleCopy = () => {
    if (fullReport) {
      navigator.clipboard.writeText(fullReport);
      toast({
        title: "Copied to Clipboard",
        description: "Your reading has been copied.",
      });
    }
  }

  const handleStartNewReading = () => {
    localStorage.removeItem('palmImageUri');
    localStorage.removeItem('palmReadingFormData');
    localStorage.removeItem('fullReport');
    router.push('/');
  }
  
  const currentStep = steps[currentStepIndex];
  const allAnswered = form.formState.isValid && currentStepIndex === steps.length;
  const processedReport = useMemo(() => fullReport ? parseMarkdown(fullReport, form.getValues('readingFocus')) : '', [fullReport, form]);

  const renderFormStep = (step: ReadingStep) => {
    if (!step) return null;
    const config = stepConfig[step];

    const renderField = () => {
      switch(step) {
        case 'sign':
          return <Select onValueChange={(v) => handleValueChange('astrologicalSign', v)} value={form.watch('astrologicalSign')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select your sign..." /></SelectTrigger><SelectContent>{astrologicalSigns.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>;
        case 'birthYearSign':
          return <Select onValueChange={(v) => handleValueChange('birthYearSign', v)} value={form.watch('birthYearSign')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select your birth year and sign..." /></SelectTrigger><SelectContent>{birthYearSignOptions.map(z => <SelectItem key={z.value} value={z.value}>{z.label}</SelectItem>)}</SelectContent></Select>;
        case 'gender':
          return <Select onValueChange={(v) => handleValueChange('gender', v)} value={form.watch('gender')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select your gender..." /></SelectTrigger><SelectContent>{genders.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent></Select>;
        case 'dependents':
          return <Select onValueChange={(v) => handleValueChange('dependents', v)} value={form.watch('dependents')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select an answer..." /></SelectTrigger><SelectContent>{dependentsOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'lifeStage':
          return <Select onValueChange={(v) => handleValueChange('lifeStage', v)} value={form.watch('lifeStage')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select an answer..." /></SelectTrigger><SelectContent>{lifeStageOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'financialPath':
          return <Select onValueChange={(v) => handleValueChange('financialPath', v)} value={form.watch('financialPath')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select an answer..." /></SelectTrigger><SelectContent>{financialPathOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'financialStyle':
            return <Select onValueChange={(v) => handleValueChange('financialStyle', v)} value={form.watch('financialStyle')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select your financial style..." /></SelectTrigger><SelectContent>{financialStyleOptions.map(item => <SelectItem key={item} value={item}><span className="whitespace-normal">{item}</span></SelectItem>)}</SelectContent></Select>;
        case 'religion':
          return <Select onValueChange={(v) => handleValueChange('religion', v)} value={form.watch('religion')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Select your belief system..." /></SelectTrigger><SelectContent>{religions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'focus':
          return <Select onValueChange={(v) => handleValueChange('readingFocus', v)} value={form.watch('readingFocus')}><SelectTrigger className="text-xl py-8"><SelectValue placeholder="Choose a focus..." /></SelectTrigger><SelectContent>{readingFocusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}><div className="flex items-center gap-2"><opt.icon className="h-5 w-5 text-muted-foreground" /><span>{opt.label}</span></div></SelectItem>)}</SelectContent></Select>;
        default: return null;
      }
    }
    
    return (
        <Card className="shadow-lg overflow-hidden bg-card/70 w-full">
            <CardHeader className="flex flex-row items-center justify-between bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                <config.icon className="h-8 w-8 text-accent" />
                <CardTitle className="font-headline text-4xl">{config.title}</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="p-6">
                {renderField()}
            </CardContent>
        </Card>
    );
  }

  const renderContent = () => {
    switch (view) {
      case 'loading':
        return (
          <div className="flex flex-col items-center gap-6 p-12 text-center">
            <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
            <h2 className="font-headline text-3xl">Weaving Your Reading...</h2>
            <p className="text-muted-foreground max-w-md text-lg">The threads of your destiny are being woven together from your palm and the stars. Please wait a moment.</p>
          </div>
        );
      case 'report':
        return (
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.5}} className="max-w-4xl mx-auto">
            <GlowingCard>
                <div className="text-center p-8 pb-0">
                    <Sparkles className="w-12 h-12 mx-auto text-accent mb-4"/>
                    <h1 className="font-headline text-5xl text-white">Your Daily Reading</h1>
                    <div className="mt-4">
                        <LiveDateTime />
                    </div>
                </div>
                
                <div className="prose prose-xl dark:prose-invert max-w-none prose-headings:font-headline prose-headings:text-accent prose-strong:text-white/90 text-lg text-white/80 leading-relaxed p-8 pt-0"
                     dangerouslySetInnerHTML={{ __html: processedReport }} />

                <div className="flex-col sm:flex-row gap-4 p-8 justify-center flex mt-8">
                    <Button onClick={handleCopy} variant="outline" className="bg-transparent text-white hover:bg-white/10 hover:text-white"><Copy className="mr-2 h-4 w-4" /> Copy Report</Button>
                    <Button onClick={handlePrint} variant="outline" className="bg-transparent text-white hover:bg-white/10 hover:text-white"><Printer className="mr-2 h-4 w-4" /> Print / Save PDF</Button>
                    <Button onClick={handleStartNewReading} className="bg-accent hover:bg-accent/90 text-accent-foreground"><RefreshCcw className="mr-2 h-4 w-4" /> New Reading</Button>
                </div>
            </GlowingCard>

            <AnimatePresence>
            {!subForm.formState.isSubmitSuccessful && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ delay: 0.5 }} className="mt-8">
                <Card className="max-w-2xl mx-auto bg-card/70">
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl">Save Your Report & Explore Your Future</CardTitle>
                        <CardDescription className="text-lg">Enter your email to receive a copy of this reading and save it to your profile.</CardDescription>
                    </CardHeader>
                    <CardContent>
                    <Form {...subForm}>
                    <form onSubmit={subForm.handleSubmit(onFinalSubmit)} className="space-y-6">
                        {showExistingUserPrompt ? (
                          <div className="p-4 border-l-4 border-accent bg-accent/10 text-accent-foreground/90 rounded-r-lg">
                            <h3 className="font-bold text-lg flex items-center gap-2"><AlertCircle /> Existing Account</h3>
                            <p className="mt-2">This email address is already associated with an account. Please sign in to save this reading to your history.</p>
                            <Button asChild className="mt-4">
                              <Link href="/login">
                                <LogIn className="mr-2 h-4 w-4"/>
                                Sign In
                              </Link>
                            </Button>
                          </div>
                        ) : (
                        <>
                          <FormField control={subForm.control} name="email" render={({ field }) => (
                              <FormItem>
                                  <FormLabel className="flex items-center gap-2 text-lg"><Mail className="w-5 h-5 text-muted-foreground"/> Email Address</FormLabel>
                                  <FormControl>
                                      <Input {...field} placeholder="your.email@example.com" className="text-lg py-7" />
                                  </FormControl>
                                  <FormMessage />
                              </FormItem>
                          )} />

                          <FormField control={subForm.control} name="consentToPolicy" render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                  <Checkbox checked={field.value} onCheckedChange={field.onChange}/>
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                  <FormLabel className="text-lg">
                                      I agree to the <Link href="/privacy" target="_blank" className="text-primary underline hover:text-primary/80">Privacy Policy</Link>.
                                  </FormLabel>
                                  <FormMessage />
                              </div>
                          </FormItem>
                          )} />

                          <FormField control={subForm.control} name="consentToCall" render={({ field }) => (
                          <FormItem>
                              <FormControl>
                              <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  id="consentToCall"
                                  className="sr-only"
                              />
                              </FormControl>
                              <FormLabel
                              htmlFor="consentToCall"
                              className={cn(
                                  "flex p-4 rounded-lg border-2 cursor-pointer transition-all items-start gap-4",
                                  field.value
                                  ? "border-primary bg-primary/10"
                                  : "border-border bg-card/50 hover:bg-card/80 hover:border-accent"
                              )}
                              >
                              <div className={cn(
                                  "flex items-center justify-center h-6 w-6 rounded-md border mt-1 shrink-0",
                                  field.value ? "bg-primary border-primary-foreground" : "bg-card border-border"
                              )}>
                              {field.value && <Check className="h-4 w-4 text-primary-foreground"/>}
                              </div>
                              <div className="space-y-1 leading-none">
                                  <span className="font-semibold text-xl text-foreground">I would like a complimentary financial consultation.</span>
                                  <FormDescription className="text-lg">
                                      By checking this, you agree to be contacted via phone to schedule a meeting. You'll also qualify for special events related to wellness and financial literacy.
                                  </FormDescription>
                              </div>
                              </FormLabel>
                          </FormItem>
                          )} />
                          
                          {subForm.watch('consentToCall') && (
                              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-muted/50 rounded-lg space-y-4">
                                  <FormField control={subForm.control} name="name" render={({ field }) => (
                                      <FormItem>
                                          <FormLabel className="flex items-center gap-2 text-lg"><User className="w-5 h-5 text-muted-foreground"/> Your Name</FormLabel>
                                          <FormControl>
                                          <Input {...field} placeholder="Jane Doe" className="text-lg py-7" />
                                          </FormControl>
                                          <FormMessage />
                                      </FormItem>
                                  )} />
                                  <FormField control={subForm.control} name="phoneNumber" render={({ field }) => (
                                      <FormItem>
                                          <FormLabel className="flex items-center gap-2 text-lg"><Phone className="w-5 h-5 text-muted-foreground"/> Phone Number</FormLabel>
                                          <FormControl>
                                          <Input {...field} placeholder="+65 1234 5678" className="text-lg py-7" />
                                          </FormControl>
                                          <FormMessage />
                                      </FormItem>
                                  )} />
                              </motion.div>
                          )}
                          <div className="flex justify-end">
                            <Button type="submit" size="lg" disabled={isSubmitting || subForm.formState.isSubmitSuccessful}>
                                {isSubmitting ? <LoaderCircle className="animate-spin" /> : subForm.formState.isSubmitSuccessful ? <><CheckCircle className="mr-2"/> Submitted</> : <>Save and Send <Send className="ml-2 h-4 w-4" /></>}
                            </Button>
                          </div>
                        </>
                        )}
                    </form>
                    </Form>
                    </CardContent>
                </Card>
            </motion.div>
            )}
            </AnimatePresence>
          </motion.div>
        );
      case 'form':
        if (steps.length === 0) {
            return (
                 <div className="flex flex-col items-center gap-6 p-12 text-center">
                    <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
                    <h2 className="font-headline text-3xl">Preparing your journey...</h2>
                 </div>
            )
        }
        
        return (
          <>
          <Dialog open={showForesightModal} onOpenChange={setShowForesightModal}>
            <DialogContent className="max-w-lg">
                <DialogHeader className="text-center items-center pt-8">
                  <AnimatedWords />
                  <DialogTitle className="font-headline text-3xl mt-4">Fortune, Foresight, & Fortitude</DialogTitle>
                   <p className="text-lg font-headline text-accent">A Message From Our Sponsor</p>
                  <DialogDescription className="text-xl text-muted-foreground max-w-sm mx-auto">
                    A reading offers foresight, but only you can provide the fortitude to seek your fortune. Your future is built by the choices you make today.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-center justify-center p-4">
                  <Button size="lg" onClick={form.handleSubmit(proceedToReport)} disabled={isGenerating}>
                    {isGenerating ? <LoaderCircle className="animate-spin" /> : "Claim Your Full Reading"}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">[Free. No email or credit card required.]</p>
                </div>
            </DialogContent>
          </Dialog>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start">
            <div className="w-full max-w-md mx-auto md:max-w-none flex flex-col items-center gap-4">
                <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg border-2 border-primary/20">
                    {palmImageUri && <Image src={palmImageUri} alt="Your palm" fill className="object-cover" />}
                     <AnimatePresence>
                        {(snippet || isSnippetLoading) && (
                            <motion.div
                                key={snippet}
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                                transition={{ duration: 0.5, type: 'spring' }}
                                className="absolute inset-0 flex items-center justify-center p-4"
                            >
                                <GlowingCard className="w-full max-w-sm">
                                  <CardContent className="p-6">
                                      <div className="flex items-center gap-4 text-center flex-col">
                                          {isSnippetLoading ? (
                                              <>
                                                  <LoaderCircle className="w-8 h-8 animate-spin text-accent" />
                                                  <p className="italic text-muted-foreground text-lg">The mystic considers...</p>
                                              </>
                                          ) : (
                                              <>
                                                  <Sparkles className="w-8 h-8 text-accent" />
                                                  <p className="italic text-xl text-foreground">{snippet}</p>
                                              </>
                                          )}
                                      </div>
                                  </CardContent>
                                </GlowingCard>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className="relative md:min-h-[450px] flex items-center">
                 <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="absolute inset-0 flex items-center justify-center z-20"
                        >
                            <Card className="bg-destructive/10 border-destructive border-2 text-destructive-foreground shadow-2xl w-full max-w-md">
                                <CardHeader>
                                    <div className="flex items-center gap-3">
                                        <AlertCircle className="h-6 w-6" />
                                        <CardTitle>Error</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-lg">{error}</p>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="destructive" onClick={() => {
                                        setError(null);
                                        setCurrentStepIndex(steps.length -1);
                                    }}>Try Again</Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence mode="wait">
                    {currentStepIndex < steps.length && !allAnswered && (
                        <motion.div
                            key={currentStepIndex}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.3 }}
                            className={cn("w-full", error ? 'blur-sm pointer-events-none' : '')}
                        >
                            <Form {...form}>
                                {renderFormStep(currentStep)}
                            </Form>
                        </motion.div>
                    )}
                     {allAnswered && !error &&(
                        <motion.div key="submit-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="w-full">
                            <GlowingCard className="text-center">
                                <CardHeader className="items-center">
                                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4"/>
                                    <CardTitle className="font-headline text-4xl">Ready for Your Reading?</CardTitle>
                                    <CardDescription className="text-xl">All the threads have been gathered. Your personalized report is just a click away.</CardDescription>
                                </CardHeader>
                                <CardFooter className="justify-center p-6">
                                     <Button onClick={() => setShowForesightModal(true)} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg">
                                        Generate My Daily Reading
                                    </Button>
                                </CardFooter>
                            </GlowingCard>
                        </motion.div>
                     )}
                </AnimatePresence>
            </div>
          </div>
          </>
        );
    }
  };

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-8 md:py-16 flex items-center justify-center flex-grow">
        <div className="w-full">
            {renderContent()}
        </div>
      </div>
    </>
  );
}

    