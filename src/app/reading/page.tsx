
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion";
import { generatePalmReadingReport } from '@/ai/flows/generate-palm-reading-report';
import { generateReadingSnippet } from '@/ai/flows/generate-reading-snippet';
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
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import ForesightIcon from '@/components/ui/foresight-icon';


const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const getAstrologicalSnippet = (sign: string): string => {
    const snippets: { [key: string]: string } = {
        "Aries": "As an Aries, your palm's strong lines suggest a natural leader, full of courage and a pioneering spirit.",
        "Taurus": "The grounded and stable shape of your hand reflects your Taurean nature, valuing security and sensual pleasures.",
        "Gemini": "For a Gemini, the complex network of lines on your palm indicates a mind that is curious, communicative, and always learning.",
        "Cancer": "As a Cancer, the gentle curve of your heart line speaks to a deeply nurturing and protective soul.",
        "Leo": "The radiant star-like pattern at the base of your fingers is a hallmark of Leo's creative and charismatic energy.",
        "Virgo": "A Virgo's palm often shows clear, well-defined lines, mirroring your analytical mind and attention to detail.",
        "Libra": "The balanced and symmetrical nature of your hand reflects your Libran pursuit of harmony, beauty, and justice.",
        "Scorpio": "For a Scorpio, the deep and intense lines on your palm hint at a passionate nature and a powerful, transformative journey.",
        "Sagittarius": "The long, straight path of your life line is characteristic of a Sagittarius—adventurous, optimistic, and always seeking truth.",
        "Capricorn": "As a Capricorn, the strong structure of your hand points to your disciplined nature and ambition to build a lasting legacy.",
        "Aquarius": "The unusual and unique line formations on your palm are a sign of the Aquarian spirit—innovative, independent, and humanitarian.",
        "Pisces": "For a Pisces, the fine, web-like lines across your palm reveal a deeply intuitive and compassionate connection to the world."
    };
    return snippets[sign] || "Your astrological sign brings a unique cosmic energy to your reading.";
};

const getBirthYearSnippet = (birthYearSign: string): string => {
    const zodiac = birthYearSign.split(' - ')[0];
    const snippets: { [key: string]: string } = {
        "Rat": "Born in the year of the Rat, your palm suggests a clever and resourceful nature, quick to spot opportunities.",
        "Ox": "As an Ox, the steady and robust lines of your hand speak to your diligent, dependable, and powerful character.",
        "Tiger": "A Tiger's palm often shows bold, dynamic lines, reflecting your courageous, competitive, and confident spirit.",
        "Rabbit": "The gentle and graceful lines on your hand are characteristic of the Rabbit—kind, elegant, and vigilant.",
        "Dragon": "Born a Dragon, the powerful and energetic patterns in your palm signify ambition, charisma, and success.",
        "Snake": "The fine, intricate lines on a Snake's palm hint at an intuitive, wise, and enigmatic personality.",
        "Horse": "As a Horse, the active and free-flowing lines of your hand reveal a love for freedom and a tireless spirit.",
        "Goat": "The soft and artistic lines of your palm reflect the gentle, compassionate, and creative soul of the Goat.",
        "Monkey": "A Monkey's palm is full of clever, intersecting lines, mirroring your sharp wit and playful, inventive mind.",
        "Rooster": "The clear and direct lines on your hand are a sign of the Rooster—observant, hardworking, and decisive.",
        "Dog": "Born in the year of the Dog, the loyal and honest lines of your palm speak to a faithful and just nature.",
        "Pig": "The full and rounded features of a Pig's palm suggest a compassionate, generous, and diligent character."
    };
    return snippets[zodiac] || "Your birth year gives you a special connection to the wisdom of the Eastern Zodiac.";
};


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
  const firestore = useFirestore();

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

  const getStepForField = (field: keyof z.infer<typeof formSchema>): ReadingStep | undefined => {
    for (const key in stepConfig) {
        const configField = stepConfig[key as ReadingStep].field;
        if(Array.isArray(configField) && configField.includes(field)) return key as ReadingStep;
        if(configField === field) return key as ReadingStep;
    }
    return undefined;
  }
  
  const advanceStep = () => {
    // Check if the next step is the 'contact' step
    if (steps[currentStepIndex] === 'focus' && currentStepIndex === steps.length - 2) {
      setShowForesightModal(true); // Show the modal first
    } else if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const proceedToContactStep = () => {
    setShowForesightModal(false);
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handleAISnippetError = (err: unknown) => {
    console.error("AI Snippet Generation Failed (Gracefully Handled):", err);
    // Don't show an error to the user, just advance to the next step.
    setIsSnippetLoading(false);
  }

  const handleAISubmitError = (err: unknown) => {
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
  }

  const generateSnippet = useCallback(async (field: keyof z.infer<typeof formSchema>, value: string | boolean) => {
    if (!palmImageUri || field === 'consentToPolicy' || value === '' || value === undefined) {
      return;
    }
    
    const stepEnum = getStepForField(field);
    if (!stepEnum) {
      return;
    }

    if (typeof value !== 'string') {
        value = String(value);
    }

    // Use pre-defined snippets for astrological and birth year signs
    if (stepEnum === 'sign') {
        setSnippet(getAstrologicalSnippet(value));
        return;
    }
    if (stepEnum === 'birthYearSign') {
        setSnippet(getBirthYearSnippet(value));
        return;
    }

    setIsSnippetLoading(true);
    setError(null);

    try {
        const result = await generateReadingSnippet({
            palmImageUri: palmImageUri,
            contextType: stepEnum === 'contact' ? field : stepEnum,
            contextValue: String(value),
        });
        setSnippet(result.snippet);
    } catch (err) {
        handleAISnippetError(err);
        return; 
    } finally {
        setIsSnippetLoading(false);
    }
    
  }, [palmImageUri, form, currentStepIndex, steps]);


  useEffect(() => {
    const storedImage = localStorage.getItem('palmImageUri');
    if (!storedImage) {
      router.push('/');
      return;
    } 
    setPalmImageUri(storedImage);

    const savedFormData = localStorage.getItem('palmReadingFormData');
    if (savedFormData) {
        const data = JSON.parse(savedFormData);
        const hand = data.hand;
        
        if (!hand) {
          router.push('/');
          return;
        }
        
        form.setValue('hand', hand);

        const activeSteps = hand === 'Left' ? leftHandSteps : rightHandSteps;
        setSteps(activeSteps);
        
        let lastAnsweredStepIndex = -1;
        // Restore form values and find the last answered step
        for(let i = 0; i < activeSteps.length; i++) {
            const step = activeSteps[i];
            const config = stepConfig[step];
            const fields = Array.isArray(config.field) ? config.field : [config.field];
            
            let allFieldsInStepAnswered = true;
            for (const field of fields) {
                // @ts-ignore
                const value = data[field];
                if (value) {
                    // @ts-ignore
                    form.setValue(field, value, { shouldValidate: true });
                }
                if (!value && field !== 'gender' && field !== 'religion' && field !== 'dependents' && field !== 'lifeStage' && field !== 'financialPath' && field !== 'financialStyle' && field !== 'phoneNumber' && field !== 'consentToCall') {
                    allFieldsInStepAnswered = false;
                }
            }

            if (allFieldsInStepAnswered) {
                lastAnsweredStepIndex = i;
            } else {
                break; // Stop when we find the first step that isn't fully answered
            }
        }
        
        // Move to the next step after the last fully answered one
        if (lastAnsweredStepIndex < activeSteps.length - 1) {
            setCurrentStepIndex(lastAnsweredStepIndex + 1);
        } else {
             setCurrentStepIndex(activeSteps.length - 1); // Or stay on the last step
        }

    } else {
       router.push('/');
    }
  }, [firestore, form, router]);

  const handleValueChange = (field: keyof z.infer<typeof formSchema>, value: string | boolean) => {
    if (!palmImageUri || value === '' || value === undefined) return;
    
    // @ts-ignore
    form.setValue(field, value, { shouldValidate: true });
    localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues()));
    
    generateSnippet(field, value);
    advanceStep();
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!palmImageUri || !values.email ) {
        toast({
            variant: "destructive",
            title: "Incomplete Information",
            description: "Please provide your email address to receive the report.",
        });
        return;
    }

    setIsSubmitting(true);
    setView('loading');
    setError(null);
    
    try {
        const submissionData = {
          ...values,
          submittedAt: serverTimestamp(),
        };
        const submissionsCollection = collection(firestore, 'readingSubmissions');
        addDocumentNonBlocking(submissionsCollection, submissionData);

        const todaysDate = new Date();
        const reportInput = {
            ...values,
            palmImageUri: palmImageUri,
            currentDate: todaysDate.toDateString(),
        };
        
        const reportResult = await generatePalmReadingReport(reportInput);
        setFullReport(reportResult.report);
        setView('report');
        localStorage.removeItem('palmReadingFormData'); // Clear data after successful submission
        localStorage.removeItem('palmImageUri'); // Also clear image
    } catch (err) {
      handleAISubmitError(err);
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
                                <Input {...field} onBlur={(e) => { field.onBlur(); generateSnippet('email', e.target.value); }} placeholder="your.email@example.com" />
                            </FormControl>
                             <FormMessage />
                        </FormItem>
                    )} />

                    <FormField control={form.control} name="consentToPolicy" render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow bg-card/70 backdrop-blur-sm">
                          <FormControl>
                              <Checkbox checked={field.value} onCheckedChange={(checked) => { handleValueChange('consentToPolicy', !!checked); }}/>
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
                            onCheckedChange={(checked) => {generateSnippet('consentToCall', !!checked); field.onChange(checked); localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues()));}}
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
                  <DialogTitle className="font-headline text-3xl mt-4">The Pillars of Destiny</DialogTitle>
                  <DialogDescription className="text-base text-muted-foreground max-w-sm mx-auto">
                    A reading offers foresight, but only you can provide the fortitude to seek your fortune. Your future is built by the choices you make today.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex justify-center p-4">
                  <Button size="lg" onClick={proceedToContactStep}>Continue to Final Step</Button>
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

    