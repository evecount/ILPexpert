"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { generatePalmReadingReport } from '@/ai/flows/generate-palm-reading-report';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, Sparkles, AlertCircle, CreditCard, Calendar, Lock, User, Briefcase, Heart } from "lucide-react";
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from '@/components/ui/separator';

const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
const readingFocusOptions = [
    { value: "General Life Path", label: "General Life Path", icon: Sparkles },
    { value: "Career & Work", label: "Career & Work", icon: Briefcase },
    { value: "Love & Relationships", label: "Love & Relationships", icon: Heart },
];

const formSchema = z.object({
  astrologicalSign: z.string({ required_error: "Please select your astrological sign." }),
  gender: z.string({ required_error: "Please select your gender." }),
  readingFocus: z.string({ required_error: "Please select a reading focus." }),
  cardName: z.string().min(2, "Name is too short."),
  cardNumber: z.string().length(16, "Card number must be 16 digits."),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Invalid expiry date format (MM/YY)."),
  cvc: z.string().min(3).max(4, "CVC must be 3 or 4 digits."),
});

type ReadingStep = 'form' | 'loading' | 'report';

export default function ReadingPage() {
  const [step, setStep] = useState<ReadingStep>('form');
  const [palmImageUri, setPalmImageUri] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cardName: "",
      cardNumber: "",
      expiryDate: "",
      cvc: "",
    },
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

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!palmImageUri) {
        setError("Palm image is missing. Please go back and upload it again.");
        return;
    }
    
    setStep('loading');
    setError(null);

    try {
      const input = {
        palmImageUri: palmImageUri,
        astrologicalSign: values.astrologicalSign,
        gender: values.gender,
        readingFocus: values.readingFocus,
        planetaryPositions: "Mars in Aries, Venus in Taurus", // Placeholder data
        retrogrades: "Mercury in Retrograde", // Placeholder data
      };
      const result = await generatePalmReadingReport(input);
      setFullReport(result.report);
      setStep('report');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate the full report. ${errorMessage}`);
      toast({
        variant: 'destructive',
        title: 'Report Generation Failed',
        description: `There was an issue generating your full report. Please try again.`,
      });
      setStep('form');
    }
  }

  const renderContent = () => {
    switch (step) {
      case 'form':
        return (
          <Card className="w-full max-w-2xl mx-auto shadow-2xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardHeader>
                  <CardTitle className="font-headline text-3xl">Unlock Your Full Report</CardTitle>
                  <CardDescription>Complete the steps below to receive your in-depth, personalized palm reading.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="flex flex-col sm:flex-row gap-8 items-start">
                    {palmImageUri && (
                      <div className="w-full sm:w-1/3">
                        <p className="font-semibold mb-2 text-center">Your Palm</p>
                        <Image src={palmImageUri} alt="Your palm" width={150} height={150} className="rounded-lg mx-auto border-2 shadow-md" />
                      </div>
                    )}
                    <div className="w-full sm:w-2/3 space-y-6">
                        <FormField
                            control={form.control}
                            name="astrologicalSign"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-lg">Your Astrological Sign</FormLabel>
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
                        <FormField
                            control={form.control}
                            name="gender"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-lg">Your Gender</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select your gender..." />
                                    </SelectTrigger>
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
                    </div>
                  </div>
                  <Separator />
                   <FormField
                        control={form.control}
                        name="readingFocus"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-lg">Reading Focus</FormLabel>
                            <FormDescription>Select an area of your life to focus the reading on.</FormDescription>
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
                  <Separator />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Payment Details</h3>
                    <p className="text-sm text-muted-foreground mb-4">This is a simulation. Do not enter real credit card information.</p>
                    <div className="space-y-4">
                        <FormField
                            control={form.control}
                            name="cardName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Name on Card</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Your Name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="cardNumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Card Number</FormLabel>
                                    <FormControl>
                                      <div className="relative">
                                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input placeholder="0000 0000 0000 0000" {...field} className="pl-10" />
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="expiryDate"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Expiry (MM/YY)</FormLabel>
                                        <FormControl>
                                          <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input placeholder="MM/YY" {...field} className="pl-10"/>
                                          </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="cvc"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>CVC</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input placeholder="123" {...field} className="pl-10"/>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Generate My Full Report</Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        );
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
          <Card className="w-full max-w-4xl mx-auto shadow-2xl animate-in fade-in-50 duration-500">
            <CardHeader className="text-center bg-muted/30 p-8 rounded-t-lg">
                <Sparkles className="w-12 h-12 mx-auto text-accent mb-4"/>
                <CardTitle className="font-headline text-4xl">Your Destiny, Revealed</CardTitle>
                <CardDescription className="text-lg">An in-depth analysis of your life-path, personality, and potential.</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="prose prose-lg dark:prose-invert max-w-none text-foreground/90 whitespace-pre-wrap font-body">
                {fullReport}
              </div>
            </CardContent>
             <CardFooter className="p-8 justify-center">
                <Button onClick={() => router.push('/')}>Start a New Reading</Button>
            </CardFooter>
          </Card>
        );
      default:
        return null;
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
