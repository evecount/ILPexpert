
"use client";

import { useState, useEffect, useCallback } from 'react';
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
import { GlowingCard } from "@/components/ui/glowing-card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, Sparkles, AlertCircle, Briefcase, Heart, Star, User, BookOpen, Printer, Copy, HandHeart, Hand, Users, Milestone, PiggyBank, Target, Mail, Activity, CheckCircle, Phone, PawPrint, RefreshCcw, ShieldQuestion, Check } from "lucide-react";
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Input } from '@/components/ui/input';
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from '@/lib/utils';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';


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
  hand: z.enum(["Left", "Right"], { required_error: "Please select which hand to read."}),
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

type ReadingStep = 'hand' | 'sign' | 'birthYearSign' | 'gender' | 'dependents' | 'lifeStage' | 'financialPath' | 'financialStyle' | 'religion' | 'focus' | 'contact';
type Snippet = { type: ReadingStep, text: string };

const leftHandSteps: ReadingStep[] = ['hand', 'sign', 'birthYearSign', 'lifeStage', 'religion', 'focus', 'contact'];
const rightHandSteps: ReadingStep[] = ['hand', 'sign', 'birthYearSign', 'dependents', 'financialPath', 'financialStyle', 'focus', 'contact'];


const stepConfig: Record<ReadingStep, { title: string; icon: React.ElementType; field: keyof z.infer<typeof formSchema> | (keyof z.infer<typeof formSchema>)[] }> = {
  hand: { title: 'Which Hand Reveals Your Story?', icon: Hand, field: 'hand' },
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


export default function ReadingPage() {
  const [steps, setSteps] = useState<ReadingStep[]>(['hand']);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [palmImageUri, setPalmImageUri] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSnippetLoading, setIsSnippetLoading] = useState<ReadingStep | null>(null);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState<'form' | 'loading' | 'report'>('form');
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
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

  const generateSnippet = useCallback(async (field: keyof z.infer<typeof formSchema>, value: string | boolean) => {
    if (!palmImageUri || field === 'consentToPolicy') return;
    const stepEnum = getStepForField(field);
    if (!stepEnum) return;

    setIsSnippetLoading(stepEnum);
    try {
        const result = await generateReadingSnippet({
            palmImageUri: palmImageUri,
            contextType: stepEnum === 'contact' ? field : stepEnum,
            contextValue: String(value),
        });
        setSnippets(prev => [...prev.filter(s => s.type !== stepEnum), { type: stepEnum, text: result.snippet }]);
    } catch (err) {
        handleAISubmitError(err);
    } finally {
        setIsSnippetLoading(null);
    }
  }, [palmImageUri]);


  useEffect(() => {
    const storedImage = localStorage.getItem('palmImageUri');
    if (!storedImage) {
      toast({ variant: "destructive", title: "No Image Found", description: "Please upload a palm image first." });
      router.push('/');
      return;
    } 
    setPalmImageUri(storedImage);

    // Load saved form data from local storage
    const savedFormData = localStorage.getItem('palmReadingFormData');
    if (savedFormData) {
        const data = JSON.parse(savedFormData);
        const hand = data.hand;
        if (hand === 'Left') setSteps(leftHandSteps);
        else if (hand === 'Right') setSteps(rightHandSteps);
        
        let lastCompletedStepIndex = -1;
        
        const processData = async () => {
          if (hand) {
             const activeSteps = hand === 'Left' ? leftHandSteps : rightHandSteps;
              for (const [key, value] of Object.entries(data)) {
                  // @ts-ignore
                  if (value && form.getValues(key) !== value) {
                      // @ts-ignore
                      form.setValue(key, value, { shouldValidate: true });
                      // @ts-ignore
                      await generateSnippet(key, value);
                      const stepIndex = activeSteps.findIndex(s => {
                          const configField = stepConfig[s].field;
                          return Array.isArray(configField) ? configField.includes(key as any) : configField === key;
                      });
                      if (stepIndex > lastCompletedStepIndex) {
                          lastCompletedStepIndex = stepIndex;
                      }
                  }
              }
              const nextStepIndex = lastCompletedStepIndex < activeSteps.length -1 ? lastCompletedStepIndex + 1 : activeSteps.length -1;
              setCurrentStepIndex(nextStepIndex);
          }
        }
        processData();
    }
  }, [firestore]);

  const handleAISubmitError = (err: unknown) => {
    console.error(err);
    let errorMessage = 'An unknown error occurred.';
    if (err instanceof Error) {
        if (err.message.includes('503') || err.message.toLowerCase().includes('overloaded')) {
            errorMessage = 'Our AI mystic is currently overwhelmed with requests. Please try again in a few moments.';
        } else {
            errorMessage = `An error occurred while generating your reading. Please try again.`;
        }
    }
    setError(errorMessage);
    toast({
      variant: 'destructive',
      title: 'Generation Failed',
      description: 'There was an issue communicating with the AI. Please try again.',
    });
  }

  const handleValueChange = async (field: keyof z.infer<typeof formSchema>, value: string | boolean) => {
    if (!palmImageUri || value === '' || value === undefined) return;
    
    // @ts-ignore
    form.setValue(field, value, { shouldValidate: true });
    
    // Save to local storage
    const currentData = form.getValues();
    localStorage.setItem('palmReadingFormData', JSON.stringify(currentData));
    
    const stepEnum = getStepForField(field);
    if(stepEnum) {
        setSnippets(prev => prev.filter(s => s.type !== stepEnum));
        await generateSnippet(field, value);
    }
      
    if (field === 'hand') {
        setSteps(value === 'Left' ? leftHandSteps : rightHandSteps);
    }

    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const finalValues = form.getValues();
    if (!palmImageUri || !finalValues.email ) {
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
          ...finalValues,
          submittedAt: serverTimestamp(),
        };
        const submissionsCollection = collection(firestore, 'readingSubmissions');
        addDocumentNonBlocking(submissionsCollection, submissionData);

        const todaysDate = new Date();
        const reportInput = {
            ...finalValues,
            palmImageUri: palmImageUri,
            currentDate: todaysDate.toDateString(),
        };
        
        const reportResult = await generatePalmReadingReport(reportInput);
        setFullReport(reportResult.report);
        setView('report');
    } catch (err) {
      handleAISubmitError(err);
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
    router.push('/');
  }
  
  const isStepCompleted = (step: ReadingStep) => {
    const field = stepConfig[step].field;
    if (Array.isArray(field)) {
      // For contact step, email and policy consent are mandatory for completion
      if (step === 'contact') {
        const emailField = field.find(f => f === 'email') as 'email';
        const policyField = field.find(f => f === 'consentToPolicy') as 'consentToPolicy';
        return !!form.watch(emailField) && !!form.watch(policyField) && form.formState.errors.email === undefined;
      }
      return field.every(f => form.watch(f as any) !== undefined && form.watch(f as any) !== '');
    }
    const value = form.watch(field as any);
    return value !== undefined && value !== '' && form.formState.errors[field as any] === undefined;
  };

  const handleBack = (index: number) => {
    const stepToReset = steps[index];
    const field = stepConfig[stepToReset].field;
    
    if (Array.isArray(field)) {
        field.forEach(f => {
            // @ts-ignore
            form.resetField(f);
            const stepEnum = getStepForField(f);
            if (stepEnum) setSnippets(prev => prev.filter(s => s.type !== stepEnum));
        });
    } else {
        // @ts-ignore
        form.resetField(field);
        const stepEnum = getStepForField(field);
        if (stepEnum) setSnippets(prev => prev.filter(s => s.type !== stepEnum));
    }

    if (stepToReset === 'hand') {
        setSteps(['hand']);
        setSnippets([]);
    }

    const currentData = form.getValues();
    localStorage.setItem('palmReadingFormData', JSON.stringify(currentData));

    setCurrentStepIndex(index);
  }

  const renderFormStep = (step: ReadingStep, index: number) => {
    const config = stepConfig[step];
    const fieldName = Array.isArray(config.field) ? config.field[0] : config.field;
    const isCompleted = isStepCompleted(step);

    const renderField = () => {
      switch(step) {
        case 'hand':
          return (
            <FormField
              control={form.control}
              name="hand"
              render={({ field }) => (
                <FormItem className="space-y-4">
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value) => handleValueChange('hand', value)}
                      defaultValue={field.value}
                      className="grid grid-cols-1 md:grid-cols-2 gap-6"
                    >
                      <FormItem>
                        <FormControl>
                          <RadioGroupItem value="Left" className="sr-only" />
                        </FormControl>
                        <FormLabel className={cn(
                          "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full",
                          field.value === 'Left'
                            ? "border-primary bg-primary/10 text-primary-foreground shadow-lg"
                            : "border-border bg-card/50 hover:bg-card hover:border-accent"
                        )}>
                          <span className="font-headline text-2xl mb-2">The Left Hand</span>
                          <span className="text-center text-sm font-normal text-muted-foreground">Reveals your innate potential, natural talents, and inner world. This is the map you were born with.</span>
                        </FormLabel>
                      </FormItem>
                       <FormItem>
                        <FormControl>
                          <RadioGroupItem value="Right" className="sr-only" />
                        </FormControl>
                        <FormLabel className={cn(
                          "flex flex-col items-center justify-center p-6 rounded-lg border-2 cursor-pointer transition-all h-full",
                          field.value === 'Right'
                            ? "border-primary bg-primary/10 text-primary-foreground shadow-lg"
                            : "border-border bg-card/50 hover:bg-card hover:border-accent"
                        )}>
                          <span className="font-headline text-2xl mb-2">The Right Hand</span>
                          <span className="text-center text-sm font-normal text-muted-foreground">Shows your actions, worldly achievements, and public persona. This is the path you are paving.</span>
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )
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
                                <Input {...field} onBlur={(e) => { field.onBlur(); handleValueChange('email', e.target.value); }} placeholder="your.email@example.com" />
                            </FormControl>
                             <FormMessage />
                        </FormItem>
                    )} />

                    <FormField control={form.control} name="consentToPolicy" render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
                          <FormControl>
                              <Checkbox checked={field.value} onCheckedChange={(checked) => { field.onChange(checked); localStorage.setItem('palmReadingFormData', JSON.stringify(form.getValues())) }}/>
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
                            onCheckedChange={(checked) => {field.onChange(checked); handleValueChange('consentToCall', !!checked)}}
                            id="consentToCall"
                            className="sr-only"
                          />
                        </FormControl>
                        <FormLabel
                          htmlFor="consentToCall"
                          className={cn(
                            "flex p-4 rounded-lg border-2 cursor-pointer transition-all items-start gap-4",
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
      <motion.div
        key={step}
        layout
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, x: -50}}
        transition={{ duration: 0.5, type: "spring" }}
      >
        <Card className="shadow-lg overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <config.icon className="h-6 w-6 text-accent" />
              <CardTitle className="font-headline text-2xl">{config.title}</CardTitle>
            </div>
            {isCompleted && index < steps.length - 1 && <Button variant="ghost" size="sm" onClick={() => handleBack(index)}>Change</Button>}
          </CardHeader>
          <CardContent className="p-6">
            {renderField()}
          </CardContent>
        </Card>
      </motion.div>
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
            <Progress value={95} className="w-[60%]" />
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
        const completedSteps = steps.slice(0, currentStepIndex).filter(s => isStepCompleted(s)).length;
        const progress = ((completedSteps + (isStepCompleted(steps[currentStepIndex]) ? 1 : 0)) / steps.length) * 100;
        const allAnswered = form.formState.isValid;
        
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            <div className="md:col-span-1 md:sticky top-24 self-start">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl">Your Journey So Far</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="relative aspect-square w-full max-w-xs mx-auto rounded-lg overflow-hidden shadow-lg border-2 border-primary/20">
                            {palmImageUri && <Image src={palmImageUri} alt="Your palm" fill className="object-cover" />}
                        </div>
                        <Progress value={progress} className="w-full" />
                        <AnimatePresence>
                        {snippets.map((snippet) => {
                            const stepInfo = stepConfig[snippet.type];
                            const Icon = stepInfo?.icon || Sparkles;

                            return (
                                <motion.div
                                    key={snippet.type}
                                    layout
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ duration: 0.3 }}
                                    className="text-sm p-3 bg-muted/50 rounded-md flex gap-3 items-start"
                                >
                                    <Icon className="w-4 h-4 mt-0.5 text-accent shrink-0" />
                                    <p className="italic">{snippet.text}</p>
                                </motion.div>
                            )
                        })}
                        </AnimatePresence>
                         {isSnippetLoading && (
                            <div className="flex items-center gap-2 text-muted-foreground"><LoaderCircle className="w-4 h-4 animate-spin" /> Fetching insight...</div>
                        )}
                    </CardContent>
                </Card>
            </div>
            <div className="md:col-span-2 space-y-6">
                <Form {...form}>
                    <AnimatePresence mode="popLayout">
                        {steps.slice(0, currentStepIndex + 1).map((step, index) => renderFormStep(step, index))}
                    </AnimatePresence>
                </Form>
                 {allAnswered && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <GlowingCard className="bg-gradient-to-br from-card to-secondary/30 text-center p-8">
                            <CardHeader>
                                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4"/>
                                <CardTitle className="font-headline text-3xl">Ready for Your Reading?</CardTitle>
                                <CardDescription>All the threads have been gathered. Your personalized report is just a click away.</CardDescription>
                            </CardHeader>
                            <CardFooter className="justify-center">
                                <Button onClick={form.handleSubmit(onSubmit)} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">Generate My Daily Reading</Button>
                            </CardFooter>
                        </GlowingCard>
                    </motion.div>
                 )}
            </div>
        </div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        {error && (
            <div className="max-w-4xl mx-auto mb-8">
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
