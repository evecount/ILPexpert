
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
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
import { LoaderCircle, Sparkles, AlertCircle, Briefcase, Heart, Star, User, BookOpen, Printer, Copy, HandHeart, Users, Milestone, PiggyBank, Target, Mail, Activity, CheckCircle, Phone, PawPrint, RefreshCcw, ShieldQuestion, Check } from "lucide-react";
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from '@/lib/utils';
import { useAuth, useFirebase, useUser } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import ForesightIcon from '@/components/ui/foresight-icon';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';


const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const generateZodiacYears = () => {
  const currentYear = new Date().getFullYear();
  const zodiacs = ["Monkey", "Rooster", "Dog", "Pig", "Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat"];
  const startYear = currentYear - 18; // Start from 18 years ago
  const years = [];
  for (let i = 0; i < 50; i++) { // Generate for the past 50 years
    const year = startYear - i;
    const zodiac = zodiacs[(year - 4) % 12];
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

const formSchema = z.object({
  hand: z.enum(["Left", "Right"]),
  astrologicalSign: z.string().min(1, "Please select your astrological sign."),
  birthYearSign: z.string().min(1, "Please select your birth year and sign."),
  gender: z.string().optional(),
  dependents: z.string().optional(),
  lifeStage: z.string().optional(),
  financialPath: z.string().optional(),
  financialStyle: z.string().optional(),
  religion: z.string().optional(),
  readingFocus: z.string().min(1, "Please select a focus for your reading."),
  email: z.string().email("Please enter a valid email address."),
  phoneNumber: z.string().optional(),
  consentToCall: z.boolean().optional(),
  consentToPolicy: z.boolean().refine(val => val === true, {
    message: "You must agree to the terms to receive your report.",
  }),
});

type ReadingStep = 'sign' | 'birthYearSign' | 'gender' | 'dependents' | 'lifeStage' | 'financialPath' | 'financialStyle' | 'religion' | 'focus' | 'contact';

const leftHandSteps: ReadingStep[] = ['sign', 'birthYearSign', 'lifeStage', 'religion', 'focus', 'contact'];
const rightHandSteps: ReadingStep[] = ['sign', 'birthYearSign', 'dependents', 'financialPath', 'financialStyle', 'focus', 'contact'];

const stepConfig: Record<ReadingStep, { title: string; icon: React.ElementType; field: keyof z.infer<typeof formSchema> | (keyof z.infer<typeof formSchema>)[] }> = {
  sign: { title: 'Your Astrological Sign', icon: Star, field: 'astrologicalSign' },
  birthYearSign: { title: 'Your Birth Year & Sign', icon: PawPrint, field: 'birthYearSign' },
  gender: { title: 'Your Gender', icon: User, field: 'gender' },
  dependents: { title: 'Who Shares Your Journey?', icon: Users, field: 'dependents' },
  lifeStage: { title: 'Your Current Chapter', icon: Milestone, field: 'lifeStage' },
  financialPath: { title: 'Your Financial Path', icon: PiggyBank, field: 'financialPath' },
  financialStyle: { title: 'Your Financial Style', icon: ShieldQuestion, field: 'financialStyle' },
  religion: { title: 'Your Spirituality', icon: HandHeart, field: 'religion' },
  focus: { title: 'Aspect to Focus On', icon: Sparkles, field: 'readingFocus' },
  contact: { title: 'Get Your Full Reading', icon: Mail, field: ['email', 'phoneNumber', 'consentToCall', 'consentToPolicy'] },
};

const AnimatedWords = () => {
    const words = ["Fortune", "Foresight", "Fortitude"];
    const radius = 80;
    return (
        <div className="relative w-48 h-48 flex items-center justify-center">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                className="absolute w-full h-full"
            >
                {words.map((word, i) => {
                    const angle = (i / words.length) * 2 * Math.PI;
                    const x = radius * Math.cos(angle);
                    const y = radius * Math.sin(angle);
                    return (
                        <motion.div
                            key={word}
                            className="absolute font-headline text-lg"
                            style={{
                                top: '50%',
                                left: '50%',
                                x: '-50%',
                                y: '-50%',
                                originX: '50%',
                                originY: '50%',
                            }}
                             initial={{ transform: `translate(${x}px, ${y}px) rotate(0deg)` }}
                             animate={{ transform: `translate(${x}px, ${y}px) rotate(360deg)` }}
                             transition={{ repeat: Infinity, duration: 20, ease: "linear", delay: i * (20/words.length) }}
                        >
                            {word}
                        </motion.div>
                    );
                })}
            </motion.div>
            <ForesightIcon className="h-24 w-24" />
        </div>
    );
};


export default function ReadingPage() {
  const [steps, setSteps] = useState<ReadingStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [palmImageUri, setPalmImageUri] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [snippet, setSnippet] = useState<string | null>(null);
  const [isSnippetLoading, setIsSnippetLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState<'form' | 'loading' | 'report'>('form');
  const [showForesightModal, setShowForesightModal] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, auth } = useFirebase();
  const { user } = useUser();


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hand: undefined,
      astrologicalSign: "",
      birthYearSign: "",
      readingFocus: "",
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

  const proceedToContactStep = () => {
    setShowForesightModal(false);
    advanceStep();
  };

  const getInstantSnippet = (type: 'astrologicalSign' | 'birthYearSign', value: string): string => {
    const astroSnippets: Record<string, string> = {
      "Aries": "An Aries... That fire is evident in the strong, assertive lines of your palm.",
      "Taurus": "Taurus, the steady. Your life line shows a deep-rooted desire for security and beauty.",
      "Gemini": "A Gemini, I see. The twin paths in your hand suggest a mind that thrives on curiosity and connection.",
      "Cancer": "As a Cancer, the gentle curve of your heart line speaks of a deeply nurturing soul.",
      "Leo": "Leo... a natural leader. Your head line shows a flair for the dramatic and a generous spirit.",
      "Virgo": "Virgo, the analyst. The intricate details of your palm reveal a mind that seeks order and purpose.",
      "Libra": "A Libra... Your hand shows a life built around a quest for balance and harmony.",
      "Scorpio": "Scorpio's intensity is written here. Your fate line runs deep, suggesting a life of passion and transformation.",
      "Sagittarius": "The Archer... Your long, straight head line points to a life of adventure and truth-seeking.",
      "Capricorn": "Capricorn's ambition is clear. The lines climb steadily upwards, a testament to your resilience.",
      "Aquarius": "An Aquarius... The unusual patterns here speak of a true original, a mind ahead of its time.",
      "Pisces": "Pisces, the mystic. Your finely woven lines show a deep connection to the currents of emotion and intuition.",
    };
    
    const zodiacSnippets: Record<string, string> = {
        "Rat": "Born in the year of the Rat, your palm shows a cleverness and resourcefulness in navigating life's challenges.",
        "Ox": "The strength of the Ox is clear in the steady, grounded foundation of your palm.",
        "Tiger": "A Tiger's courage... Your bold life line suggests a journey filled with passion and daring.",
        "Rabbit": "Year of the Rabbit... The gentle, graceful lines here speak of a life guided by diplomacy and kindness.",
        "Dragon": "The Dragon's power is undeniable. The energy in your palm suggests a destiny larger than life.",
        "Snake": "Born in the year of the Snake, your hand reveals a natural wisdom and an intuitive grasp of life's mysteries.",
        "Horse": "The free spirit of the Horse is written in the open, sweeping lines of your palm, yearning for adventure.",
        "Goat": "Year of the Goat... a gentle soul. Your hand suggests a creative spirit and a need for harmony.",
        "Monkey": "The Monkey's cleverness is evident. Your palm is full of complex lines, showing a quick and inventive mind.",
        "Rooster": "A Rooster's confidence shines through. Your head line is clear and direct, suggesting a decisive nature.",
        "Dog": "The loyalty of the Dog is a powerful force. Your heart line shows a deep capacity for devotion.",
        "Pig": "Born in the year of the Pig, your palm suggests a generous spirit and an appreciation for the good things in life.",
    };

    if (type === 'astrologicalSign') {
        return astroSnippets[value] || "An interesting choice... it adds a new layer to your story.";
    }
    if (type === 'birthYearSign') {
        const sign = value.split(' - ')[0];
        return zodiacSnippets[sign] || "Your birth year tells a story of its time, adding to the richness of your path.";
    }
    return "A fascinating detail, adding more depth to your reading.";
  };


  const generateSnippet = useCallback(async (field: keyof z.infer<typeof formSchema>, value: string | boolean) => {
    if (!palmImageUri || value === '' || value === undefined) {
      return;
    }
    
    setIsSnippetLoading(true);
    setSnippet(null);

    const isLastQuestion = currentStepIndex === steps.length - 2;

    if (field === 'astrologicalSign' || field === 'birthYearSign') {
        const instantSnippet = getInstantSnippet(field, String(value));
        setSnippet(instantSnippet);
        setIsSnippetLoading(false);
        advanceStep();
        return;
    }

    if (isLastQuestion) {
        setShowForesightModal(true);
        setIsSnippetLoading(false);
        return;
    }


    const stepEnum = Object.keys(stepConfig).find(key => {
        const configField = stepConfig[key as ReadingStep].field;
        return Array.isArray(configField) ? configField.includes(field) : configField === field;
    }) as ReadingStep | undefined;
    
    if (!stepEnum) {
      advanceStep();
      setIsSnippetLoading(false);
      return;
    }


    const journeySoFar = form.getValues();
    const input: GenerateReadingSnippetInput = {
        palmImageUri: palmImageUri,
        newlyAddedContext: {
            type: stepEnum === 'contact' ? field : stepEnum,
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
        // Fallback to a generic snippet if AI fails
        setSnippet("A fascinating detail, adding more depth to your reading.");
    } finally {
        setIsSnippetLoading(false);
        advanceStep();
    }
  }, [palmImageUri, form, steps, currentStepIndex]);

  useEffect(() => {
    // Silently sign in the user anonymously if they are not already signed in.
    if (auth && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user]);


  useEffect(() => {
    const storedImage = localStorage.getItem('palmImageUri');
    const savedReport = localStorage.getItem('fullReport');
    
    if (savedReport) {
      setFullReport(savedReport);
      setView('report');
      // We still need form data for the header, so we try to load it
      const savedFormData = localStorage.getItem('palmReadingFormData');
      if (savedFormData) {
        try {
          const data = JSON.parse(savedFormData);
          form.reset(data);
        } catch (e) {
          // It's okay if this fails, the report is the main thing.
        }
      }
      return;
    }
    
    if (!storedImage) {
      router.push('/');
      return;
    } 
    setPalmImageUri(storedImage);

    const savedFormData = localStorage.getItem('palmReadingFormData');
    if (savedFormData) {
        try {
            const data = JSON.parse(savedFormData);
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
                const fields = Array.isArray(config.field) ? config.field : [config.field];
                
                let allFieldsInStepAnswered = true;
                for (const field of fields) {
                    const value = data[field as keyof typeof data];
                    if (!value && field !== 'gender' && field !== 'religion' && field !== 'dependents' && field !== 'lifeStage' && field !== 'financialPath' && field !== 'financialStyle' && field !== 'phoneNumber' && field !== 'consentToCall' && field !== 'consentToPolicy') {
                        allFieldsInStepAnswered = false;
                        break;
                    }
                }

                if (allFieldsInStepAnswered) {
                    lastAnsweredStepIndex = i;
                } else {
                    break;
                }
            }
            
            if (lastAnsweredStepIndex < activeSteps.length - 1) {
                setCurrentStepIndex(lastAnsweredStepIndex + 1);
            } else {
                 setCurrentStepIndex(activeSteps.length - 1);
            }
        } catch (e) {
            console.error("Failed to parse saved form data", e);
            localStorage.removeItem('palmReadingFormData');
            router.push('/');
        }
    } else {
       router.push('/');
    }
  }, [firestore, form, router]);


  const handleValueChange = (field: keyof z.infer<typeof formSchema>, value: string | boolean) => {
    if (value === '' || value === undefined) return;
    
    // @ts-ignore
    form.setValue(field, value, { shouldValidate: true });
    localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues()));
    
    generateSnippet(field, value);
  };
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!palmImageUri || !values.email || !user?.uid) {
        toast({
            variant: "destructive",
            title: "Incomplete Information",
            description: "Could not submit reading. Ensure you are signed in and have provided your email.",
        });
        return;
    }

    setIsSubmitting(true);
    setView('loading');
    setError(null);
    
    try {
        const submissionData = {
          ...values,
          userId: user.uid,
          submittedAt: serverTimestamp(),
        };
        if (firestore && user?.uid) {
            const readingsCollection = collection(firestore, 'users', user.uid, 'readings');
            addDocumentNonBlocking(readingsCollection, submissionData);
        }

        const todaysDate = new Date();
        const reportInput = {
            ...values,
            palmImageUri: palmImageUri,
            currentDate: todaysDate.toDateString(),
        };
        
        const reportResult = await generatePalmReadingReport(reportInput);
        setFullReport(reportResult.report);
        localStorage.setItem('fullReport', reportResult.report);
        setView('report');

    } catch (err) {
      console.error("AI Report Generation Failed:", err);
      let errorMessage = 'An unknown error occurred.';
      if (err instanceof Error) {
          if (err.message.includes('503') || err.message.toLowerCase().includes('overloaded') || err.message.includes('429')) {
              errorMessage = 'Our AI mystic is currently overwhelmed with requests. Please try again in a few moments.';
          } else {
              errorMessage = `An error occurred while generating your reading. Please try again.`;
          }
      }
      setError(errorMessage);
      setIsSubmitting(false);
      setView('form');
    } finally {
        setIsSubmitting(false);
    }
  }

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
  const allAnswered = form.formState.isValid;

  const renderFormStep = (step: ReadingStep) => {
    if (!step) return null;
    const config = stepConfig[step];

    const renderField = () => {
      switch(step) {
        case 'sign':
          return <Select onValueChange={(v) => handleValueChange('astrologicalSign', v)} value={form.watch('astrologicalSign')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select your sign..." /></SelectTrigger><SelectContent>{astrologicalSigns.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>;
        case 'birthYearSign':
          return <Select onValueChange={(v) => handleValueChange('birthYearSign', v)} value={form.watch('birthYearSign')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select your birth year and sign..." /></SelectTrigger><SelectContent>{birthYearSignOptions.map(z => <SelectItem key={z.value} value={z.value}>{z.label}</SelectItem>)}</SelectContent></Select>;
        case 'gender':
          return <Select onValueChange={(v) => handleValueChange('gender', v)} value={form.watch('gender')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select your gender..." /></SelectTrigger><SelectContent>{genders.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent></Select>;
        case 'dependents':
          return <Select onValueChange={(v) => handleValueChange('dependents', v)} value={form.watch('dependents')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select an answer..." /></SelectTrigger><SelectContent>{dependentsOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'lifeStage':
          return <Select onValueChange={(v) => handleValueChange('lifeStage', v)} value={form.watch('lifeStage')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select an answer..." /></SelectTrigger><SelectContent>{lifeStageOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'financialPath':
          return <Select onValueChange={(v) => handleValueChange('financialPath', v)} value={form.watch('financialPath')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select an answer..." /></SelectTrigger><SelectContent>{financialPathOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'financialStyle':
            return <Select onValueChange={(v) => handleValueChange('financialStyle', v)} value={form.watch('financialStyle')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select your financial style..." /></SelectTrigger><SelectContent>{financialStyleOptions.map(item => <SelectItem key={item} value={item}><span className="whitespace-normal">{item}</span></SelectItem>)}</SelectContent></Select>;
        case 'religion':
          return <Select onValueChange={(v) => handleValueChange('religion', v)} value={form.watch('religion')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Select your belief system..." /></SelectTrigger><SelectContent>{religions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>;
        case 'focus':
          return <Select onValueChange={(v) => handleValueChange('readingFocus', v)} value={form.watch('readingFocus')}><SelectTrigger className="text-base py-6"><SelectValue placeholder="Choose a focus..." /></SelectTrigger><SelectContent>{readingFocusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}><div className="flex items-center gap-2"><opt.icon className="h-4 w-4 text-muted-foreground" /><span>{opt.label}</span></div></SelectItem>)}</SelectContent></Select>;
        case 'contact':
            return (
                <div className="space-y-6">
                    <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2 text-base"><Mail className="w-4 h-4 text-muted-foreground"/> Email Address</FormLabel>
                             <FormDescription>Your full report will be sent here.</FormDescription>
                            <FormControl>
                                <Input {...field} onBlur={(e) => { field.onBlur(); localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues())); }} placeholder="your.email@example.com" />
                            </FormControl>
                             <FormMessage />
                        </FormItem>
                    )} />

                    <FormField control={form.control} name="consentToPolicy" render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow bg-card/70 backdrop-blur-sm">
                          <FormControl>
                              <Checkbox checked={field.value} onCheckedChange={(checked) => { field.onChange(checked); localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues())); }}/>
                          </FormControl>
                          <div className="space-y-1 leading-none">
                              <FormLabel>
                                  I agree to the <Link href="/privacy" target="_blank" className="text-primary underline hover:text-primary/80">Privacy Policy</Link>.
                              </FormLabel>
                              <FormDescription>
                                  By checking this box, you consent to us processing your information to generate and email you your personalized report.
                              </FormDescription>
                               <FormMessage />
                          </div>
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="consentToCall" render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => {handleValueChange('consentToCall', !!checked);}}
                            id="consentToCall"
                            className="sr-only"
                          />
                        </FormControl>
                        <FormLabel
                          htmlFor="consentToCall"
                          className={cn(
                            "flex p-4 rounded-lg border-2 cursor-pointer transition-all items-start gap-4 bg-card/70 backdrop-blur-sm",
                             field.value
                              ? "border-primary bg-primary/10 text-primary-foreground shadow-md"
                              : "border-border bg-card/50 hover:bg-card hover:border-accent"
                          )}
                        >
                          <div className={cn(
                            "flex items-center justify-center h-6 w-6 rounded-md border mt-1 shrink-0",
                             field.value ? "bg-primary border-primary-foreground" : "bg-card border-border"
                          )}>
                           {field.value && <Check className="h-4 w-4 text-primary-foreground"/>}
                          </div>
                          <div className="space-y-1 leading-none">
                              <span className="font-semibold text-base text-foreground">I would like a complimentary financial consultation.</span>
                              <FormDescription className="text-sm">
                                  By checking this, you agree to be contacted via phone to schedule a meeting. You'll also qualify for special events related to wellness and financial literacy.
                              </FormDescription>
                          </div>
                        </FormLabel>
                      </FormItem>
                    )} />
                    
                    {form.watch('consentToCall') && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-muted/50 rounded-lg">
                            <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground"/> Phone Number</FormLabel>
                                    <FormControl>
                                      <Input {...field} placeholder="+65 1234 5678" onBlur={(e) => { field.onBlur(); localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues())); }} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </motion.div>
                    )}
                </div>
            );
        default: return null;
      }
    }
    
    return (
        <Card className="shadow-lg overflow-hidden bg-card/70 backdrop-blur-sm w-full">
            <CardHeader className="flex flex-row items-center justify-between bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                <config.icon className="h-6 w-6 text-accent" />
                <CardTitle className="font-headline text-2xl">{config.title}</CardTitle>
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
            <h2 className="font-headline text-3xl">Conjuring Your Reading...</h2>
            <p className="text-muted-foreground max-w-md">The celestial energies are aligning. Our AI mystic is weaving together the threads of your past, present, and future from your palm and the stars.</p>
          </div>
        );
      case 'report':
        return (
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.5}} className="max-w-4xl mx-auto">
            <GlowingCard>
              <CardHeader className="text-center bg-muted/30 p-8 rounded-t-lg">
                  <Sparkles className="w-12 h-12 mx-auto text-accent mb-4"/>
                  <CardTitle className="font-headline text-4xl">Your Daily Reading</CardTitle>
                  <CardDescription className="text-lg">An in-depth analysis based on your {form.getValues('hand')} Hand for today.</CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="prose prose-lg dark:prose-invert max-w-none text-foreground/90 whitespace-pre-wrap font-body">
                  {fullReport}
                </div>
              </CardContent>
               <CardFooter className="flex-col sm:flex-row gap-4 p-8 justify-center border-t">
                  <Button onClick={handleCopy} variant="outline"><Copy className="mr-2 h-4 w-4" /> Copy Report</Button>
                  <Button onClick={handlePrint} variant="outline"><Printer className="mr-2 h-4 w-4" /> Print / Save PDF</Button>
                  <Button onClick={handleStartNewReading}><RefreshCcw className="mr-2 h-4 w-4" /> New Reading</Button>
              </CardFooter>
            </GlowingCard>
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
            <DialogContent className="max-w-lg bg-card/80 backdrop-blur-xl">
                <DialogHeader className="text-center items-center pt-8">
                  <AnimatedWords />
                  <DialogTitle className="font-headline text-3xl mt-4">Fortune, Foresight, & Fortitude</DialogTitle>
                   <p className="text-sm font-headline text-accent">A Message From Our Sponsor</p>
                  <DialogDescription className="text-base text-muted-foreground max-w-sm mx-auto">
                    A reading offers foresight, but only you can provide the fortitude to seek your fortune. Your future is built by the choices you make today.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex justify-center p-4">
                  <Button size="lg" onClick={proceedToContactStep}>Claim Your Full Reading</Button>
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
                                <Card className="bg-card/80 backdrop-blur-lg shadow-2xl w-full max-w-sm">
                                    <CardContent className="p-6">
                                        <div className="flex items-center gap-4 text-center flex-col">
                                            {isSnippetLoading ? (
                                                <>
                                                    <LoaderCircle className="w-8 h-8 animate-spin text-accent" />
                                                    <p className="italic text-muted-foreground">The mystic considers...</p>
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-8 h-8 text-accent" />
                                                    <p className="italic text-lg text-foreground">{snippet}</p>
                                                </>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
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
                                    <Button variant="destructive" onClick={() => {setError(null);}}>Try Again</Button>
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
                     {allAnswered && (
                        <motion.div key="submit-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="w-full">
                            <GlowingCard className="text-center">
                                <CardHeader>
                                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4"/>
                                    <CardTitle className="font-headline text-3xl">Ready for Your Reading?</CardTitle>
                                    <CardDescription>All the threads have been gathered. Your personalized report is just a click away.</CardDescription>
                                </CardHeader>
                                <CardFooter className="justify-center p-6">
                                    <Button onClick={form.handleSubmit(onSubmit)} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isSubmitting}>
                                        {isSubmitting ? <LoaderCircle className="animate-spin" /> : 'Generate My Daily Reading'}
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
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16 flex items-center justify-center">
        <div className="w-full">
            {renderContent()}
        </div>
      </main>
      <Footer />
    </div>
  );
}
