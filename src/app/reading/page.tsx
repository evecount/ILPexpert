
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
import { useAuth, useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
import { addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import ForesightIcon from '@/components/ui/foresight-icon';
import { initiateAnonymousSignIn, linkAnonymousUserWithEmail } from '@/firebase/non-blocking-login';
import LiveDateTime from '@/components/home/LiveDateTime';
import { Separator } from '@/components/ui/separator';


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

const parseMarkdown = (markdown: string) => {
    if (!markdown) return '';
    return markdown
        .replace(/^### (.*$)/gim, '<h3 class="text-2xl font-bold mt-6 mb-3 text-primary/90">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 class="text-3xl font-bold mt-8 mb-4">$1</h2>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-accent">$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/\n/g, '<br />');
};

type UserProfile = {
    displayName: string;
    astrologicalSign?: string;
    birthYearSign?: string;
    gender?: string;
}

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

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid || user.isAnonymous) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid, user?.isAnonymous]);
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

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
    if(isProfileLoading) return;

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

    let initialFormData;
    if (storedFormData) {
        try {
            initialFormData = JSON.parse(storedFormData);
        } catch (e) {
            console.error("Failed to parse saved form data", e);
            localStorage.removeItem('palmReadingFormData');
            router.push('/');
            return;
        }
    } else {
        router.push('/');
        return;
    }
    
    const hand = initialFormData.hand;
    if (!hand) {
      router.push('/');
      return;
    }
    
    const activeSteps = hand === 'Left' ? leftHandSteps : rightHandSteps;
    setSteps(activeSteps);

    if (userProfile) {
        // Logged-in user with a profile, pre-fill and skip to focus.
        const mergedData = { 
            ...initialFormData, 
            astrologicalSign: userProfile.astrologicalSign || initialFormData.astrologicalSign,
            birthYearSign: userProfile.birthYearSign || initialFormData.birthYearSign,
            gender: userProfile.gender || initialFormData.gender,
        };
        form.reset(mergedData);
        // Skip right to the 'focus' question
        const focusIndex = activeSteps.indexOf('focus');
        if (focusIndex !== -1) {
            setCurrentStepIndex(focusIndex);
        }
    } else {
        // Anonymous user or new logged-in user, proceed with normal flow
        form.reset(initialFormData);
        let lastAnsweredStepIndex = -1;
        for(let i = 0; i < activeSteps.length; i++) {
            const step = activeSteps[i];
            const config = stepConfig[step];
            const field = config.field;
            
            const value = initialFormData[field as keyof typeof initialFormData];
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
    }

  }, [form, router, user, userProfile, isProfileLoading]);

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

    if (!finalUserId || !firestore || !fullReport) {
      toast({
        variant: "destructive",
        title: "Incomplete Information",
        description: "Could not save reading. Your session may have expired or the report is missing.",
      });
      setIsSubmitting(false);
      return;
    }

    // Save the reading submission including the report text
    const submissionData = {
      ...readingValues,
      ...submissionValues,
      userId: finalUserId,
      submittedAt: serverTimestamp(),
      report: fullReport, // Save the AI-generated report
    };
    const readingsCollection = collection(firestore, 'users', finalUserId, 'readings');
    addDocumentNonBlocking(readingsCollection, submissionData);

    // Also update the main user profile with the latest basic info
    const userProfileRef = doc(firestore, 'users', finalUserId);
    setDocumentNonBlocking(userProfileRef, {
        displayName: submissionValues.name || user?.displayName || user?.email?.split('@')[0],
        astrologicalSign: readingValues.astrologicalSign,
        birthYearSign: readingValues.birthYearSign,
        gender: readingValues.gender
    }, { merge: true });

    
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
      const plainText = fullReport.replace(/<br \/>/g, '\n').replace(/<[^>]+>/g, '');
      navigator.clipboard.writeText(plainText);
      toast({
        title: "Copied to Clipboard",
        description: "Your reading has been copied as plain text.",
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
  const processedReport = useMemo(() => fullReport ? parseMarkdown(fullReport) : '', [fullReport]);

  const renderFormStep = (step: ReadingStep) => {
    if (!step) return null;
    const config = stepConfig[step];
    const field = config.field;
    let options: { value: string; label: string; icon?: React.ElementType }[] = [];
  
    switch (field) {
      case 'astrologicalSign': options = astrologicalSigns.map(s => ({ value: s, label: s })); break;
      case 'birthYearSign': options = birthYearSignOptions; break;
      case 'gender': options = genders.map(s => ({ value: s, label: s })); break;
      case 'dependents': options = dependentsOptions.map(s => ({ value: s, label: s })); break;
      case 'lifeStage': options = lifeStageOptions.map(s => ({ value: s, label: s })); break;
      case 'financialPath': options = financialPathOptions.map(s => ({ value: s, label: s })); break;
      case 'financialStyle': options = financialStyleOptions.map(s => ({ value: s, label: s })); break;
      case 'religion': options = religions.map(s => ({ value: s, label: s })); break;
      case 'readingFocus': options = readingFocusOptions; break;
    }
  
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <div className="flex items-center gap-3">
            <config.icon className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline text-3xl">{config.title}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name={field}
            render={({ field: formField }) => (
              <FormItem>
                <Select onValueChange={(value) => handleValueChange(field, value)} defaultValue={formField.value}>
                  <FormControl>
                    <SelectTrigger className="w-full text-lg py-7">
                      <SelectValue placeholder="Select an option..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {options.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-lg">
                        <div className="flex items-center gap-2">
                          {option.icon && <option.icon className="w-4 h-4" />}
                          {option.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    );
  };
  

  const renderContent = () => {
    switch (view) {
      case 'loading':
        return (
          <Card className="max-w-lg mx-auto bg-card/80">
            <CardContent className="flex flex-col items-center gap-6 p-12 text-center">
              <ForesightIcon className="w-24 h-24" />
              <h2 className="font-headline text-3xl mt-4">Weaving Your Reading...</h2>
              <p className="text-muted-foreground max-w-md text-lg">The threads of your destiny are being woven together from your palm and the stars. Please wait a moment.</p>
              <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
            </CardContent>
          </Card>
        );
      case 'report':
        return (
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.5}} className="max-w-4xl mx-auto space-y-8">
            <Card className="bg-card/70 backdrop-blur-sm">
                <div className="text-center p-8 pb-4">
                    <Sparkles className="w-12 h-12 mx-auto text-accent mb-4"/>
                    <h1 className="font-headline text-5xl text-foreground">Your Daily Reading</h1>
                    <div className="mt-4">
                        <LiveDateTime />
                    </div>
                </div>
                
                <div className="prose prose-xl dark:prose-invert max-w-none prose-headings:font-headline prose-headings:text-accent prose-strong:text-accent text-lg text-foreground/80 leading-relaxed px-8"
                     dangerouslySetInnerHTML={{ __html: processedReport }} />

                <div className="flex-col sm:flex-row gap-4 px-8 pb-8 pt-8 justify-center flex mt-8">
                    <Button onClick={handleCopy} variant="outline" className="bg-transparent text-foreground hover:bg-white/10 hover:text-foreground"><Copy className="mr-2 h-4 w-4" /> Copy Report</Button>
                    <Button onClick={handlePrint} variant="outline" className="bg-transparent text-foreground hover:bg-white/10 hover:text-foreground"><Printer className="mr-2 h-4 w-4" /> Print / Save PDF</Button>
                    <Button onClick={handleStartNewReading} className="bg-accent hover:bg-accent/90 text-accent-foreground"><RefreshCcw className="mr-2 h-4 w-4" /> New Reading</Button>
                </div>
            </Card>

            <Card className="max-w-3xl mx-auto bg-card/70 backdrop-blur-sm">
              <CardContent className="p-8 space-y-4">
                <div className="flex items-center gap-4 justify-center">
                    <ForesightIcon className="h-16 w-16" />
                    <h2 className="font-headline text-3xl text-foreground">From Foresight to Fortitude</h2>
                </div>
                <div className="text-lg text-center text-foreground/80 max-w-3xl mx-auto space-y-4">
                    <p>Your palm shows a unique journey, a life story full of potential. The reading you've received is a form of <strong className="text-accent">foresight</strong>—a tool for entertainment and self-reflection that we hope inspires you on your path.</p>
                    <p>However, building the future you envision requires <strong className="text-accent">fortitude</strong>—the strength and wisdom to make sound, real-world choices. While your reading offers a magical perspective, true peace of mind comes from knowing you are protected against what you cannot control.</p>
                    <p className="italic text-sm text-foreground/60">This reading is sponsored by professional financial consultants from a leading insurance company. They believe that while we should all strive for fortune, it is just as important to build fortitude. A financial plan is not about predicting the future; it's about securing it.</p>
                </div>
              </CardContent>
            </Card>
            
            <AnimatePresence>
            {!subForm.formState.isSubmitSuccessful && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ delay: 0.5 }}>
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
                                  field.value ? "bg-primary border-primary" : "bg-card border-border"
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
        if (steps.length === 0 || (user && !user.isAnonymous && isProfileLoading)) {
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
                  <ForesightIcon className="h-24 w-24" />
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
