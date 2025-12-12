
"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, doc, Timestamp, query, orderBy, limit } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Header from '@/components/layout/Header';
import { Skeleton } from '@/components/ui/skeleton';
import { Hand, ArrowRight, BookOpen, LoaderCircle, Save, Info } from 'lucide-react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { readingFocusOptions } from '@/lib/options';
import { motion } from 'framer-motion';


type Reading = {
  id: string;
  readingFocus: string;
  submittedAt: Timestamp;
  hand: 'Left' | 'Right';
  astrologicalSign: string;
  birthYearSign: string;
  gender: string;
  dependents?: string;
  lifeStage?: string;
  financialPath?: string;
  financialStyle?: string;
  religion?: string;
};

const profileSchema = z.object({
  displayName: z.string().min(2, { message: 'Display name must be at least 2 characters.' }).max(50, { message: 'Display name cannot exceed 50 characters.' }),
  astrologicalSign: z.string().optional(),
  birthYearSign: z.string().optional(),
  gender: z.string().optional(),
  dependents: z.string().optional(),
  lifeStage: z.string().optional(),
  financialPath: z.string().optional(),
  financialStyle: z.string().optional(),
  religion: z.string().optional(),
  lifePhilosophy: z.string().max(500, { message: 'Cannot exceed 500 characters.' }).optional(),
  stressRelievers: z.string().max(500, { message: 'Cannot exceed 500 characters.' }).optional(),
  motivationSource: z.string().max(500, { message: 'Cannot exceed 500 characters.' }).optional(),
});

type UserProfile = z.infer<typeof profileSchema>;

const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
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
const dependentsOptions = ["Just myself for now", "My partner", "My children", "My family & loved ones"];
const lifeStageOptions = ["Building my career", "Starting a family", "Planning for the future", "Enjoying the fruits of my labor"];
const financialPathOptions = ["Fortifying My Foundations", "Cultivating Growth & Opportunity", "Designing My Legacy", "Engineering Financial Freedom"];
const financialStyleOptions = ["The Steady Guardian (I prioritize safety and stability)", "The Balanced Builder (I'm comfortable with moderate risk for steady growth)", "The Daring Pioneer (I embrace higher risks for greater potential returns)"];
const religions = ["Christianity", "Islam", "Hinduism", "Buddhism", "Judaism", "Spiritual but not religious", "Agnostic", "Atheist", "Prefer not to say"];


function ReadingHistoryItem({ reading }: { reading: Reading }) {
  const displayDate = reading.submittedAt ? format(reading.submittedAt.toDate(), 'MMMM d, yyyy, h:mm a') : 'Date not available';
  
  return (
    <Link href={`/reading/${reading.id}`} passHref>
      <Card className="hover:border-primary hover:shadow-lg transition-all cursor-pointer bg-card/70">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BookOpen className="h-6 w-6 text-accent" />
            <div>
              <p className="font-semibold">{reading.readingFocus}</p>
              <p className="text-sm text-muted-foreground">
                {displayDate}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}

function UserProfileForm({ user, profileData, latestReading, isLoading }: { user: any; profileData: UserProfile | null, latestReading: Reading | null, isLoading: boolean }) {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const form = useForm<UserProfile>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: '',
      astrologicalSign: '',
      birthYearSign: '',
      gender: '',
      dependents: '',
      lifeStage: '',
      financialPath: '',
      financialStyle: '',
      religion: '',
      lifePhilosophy: '',
      stressRelievers: '',
      motivationSource: '',
    },
  });

  useEffect(() => {
    // This effect populates the form with the right data in the right order of priority
    if (isLoading) return; // Don't do anything while data is loading

    // Priority 1: If a full user profile exists, use it as the source of truth.
    if (profileData) {
      form.reset(profileData);
      return;
    }
    
    // Priority 2: If no profile, but there's a past reading, use it to bootstrap the profile.
    if (latestReading) {
        form.reset({
            displayName: user?.email?.split('@')[0] || '',
            astrologicalSign: latestReading.astrologicalSign || '',
            birthYearSign: latestReading.birthYearSign || '',
            gender: latestReading.gender || '',
            dependents: latestReading.dependents || '',
            lifeStage: latestReading.lifeStage || '',
            financialPath: latestReading.financialPath || '',
            financialStyle: latestReading.financialStyle || '',
            religion: latestReading.religion || '',
            lifePhilosophy: '',
            stressRelievers: '',
            motivationSource: '',
        });
        return;
    }

    // Priority 3: If no profile and no readings, just use the user's email for the display name.
    if (user?.email) {
      form.reset({
        ...form.getValues(), // keep any other default values
        displayName: user.email.split('@')[0],
      });
    }

  }, [profileData, latestReading, user, form, isLoading]);

  const onSubmit = (values: UserProfile) => {
    if (!firestore || !user?.uid) return;
    const profileRef = doc(firestore, 'users', user.uid);
    // Use { merge: true } to update the document without overwriting existing fields
    setDocumentNonBlocking(profileRef, values, { merge: true });
    toast({
      title: "Profile Saved",
      description: "Your information has been successfully updated.",
    });
  };

  if (isLoading) {
      return <Skeleton className="h-[900px] w-full" />;
  }

  return (
    <Card className="bg-card/70">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Your Profile</CardTitle>
        <CardDescription>This information helps personalize your experience and makes future readings faster. Keep it updated to ensure the most accurate insights.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <FormField control={form.control} name="astrologicalSign" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Astrological Sign</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger><SelectValue placeholder="Select your sign" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {astrologicalSigns.map(sign => <SelectItem key={sign} value={sign}>{sign}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="birthYearSign" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Birth Year & Sign</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger><SelectValue placeholder="Select your birth year" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {birthYearSignOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="gender" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger><SelectValue placeholder="Select your gender" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {genders.map(gender => <SelectItem key={gender} value={gender}>{gender}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
             </div>
             
             <Separator />

            <div className="space-y-4">
                <h4 className="text-lg font-medium text-accent">Your Life & Path</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="lifeStage" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Your Current Chapter</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select your current chapter..." /></SelectTrigger></FormControl>
                                <SelectContent>{lifeStageOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="dependents" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Who Shares Your Journey?</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select an answer..." /></SelectTrigger></FormControl>
                                <SelectContent>{dependentsOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="financialPath" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Your Path to Abundance</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select your financial path..." /></SelectTrigger></FormControl>
                                <SelectContent>{financialPathOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="financialStyle" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Your Approach to Fortune</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select your financial style..." /></SelectTrigger></FormControl>
                                <SelectContent>{financialStyleOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
            </div>

            <Separator />
            
            <div className="space-y-4">
                <h4 className="text-lg font-medium text-accent">Your Inner World</h4>
                <FormField control={form.control} name="religion" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Your Spirituality</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select your spiritual belief..." /></SelectTrigger></FormControl>
                            <SelectContent>{religions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField
                  control={form.control}
                  name="lifePhilosophy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What's your life philosophy?</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="e.g., 'Live and let live', 'Carpe diem'..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="stressRelievers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>How do you relieve stress?</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="e.g., 'Exercise', 'Meditation', 'Creative hobbies'..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="motivationSource"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What is your primary motivation?</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="e.g., 'My family', 'Achieving my goals', 'Making a difference'..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" size="lg">
                <Save className="mr-2 h-4 w-4" /> Save Profile
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [dailyFocus, setDailyFocus] = useState('');


  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const readingsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'users', user.uid, 'readings'),
      orderBy('submittedAt', 'desc')
    );
  }, [firestore, user?.uid]);

  const { data: readings, isLoading: areReadingsLoading } = useCollection<Reading>(readingsQuery);
  
  const latestReadingQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'users', user.uid, 'readings'),
      orderBy('submittedAt', 'desc'),
      limit(1)
    );
  }, [firestore, user?.uid]);

  const { data: latestReadingData, isLoading: isLatestReadingLoading } = useCollection<Reading>(latestReadingQuery);
  const latestReading = latestReadingData?.[0] || null;

  const isProfileComplete = useMemo(() => {
    if (!userProfile) return false;
    // Check for some key fields to determine if the profile is "complete enough"
    return userProfile.displayName && userProfile.astrologicalSign && userProfile.birthYearSign && userProfile.gender;
  }, [userProfile]);

  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Dashboard...</p>
      </div>
    );
  }

  const handleStartNewReading = () => {
    if (!dailyFocus || !isProfileComplete || !userProfile) {
        if (!isProfileComplete) {
            // Optional: You can show a toast here if you want more aggressive feedback.
            // toast({ variant: "destructive", title: "Profile Incomplete", description: "Please complete your profile to get a daily reading." });
        }
        return;
    }
    
    // Clear any previous session data from the reading flow
    localStorage.removeItem('palmImageUri');
    localStorage.removeItem('fullReport');
    localStorage.removeItem('palmReadingFormData');
  
    // Pre-populate the form data for the reading page from the user's saved profile
    const newReadingData = {
      ...userProfile, // Spread all fields from the saved profile
      readingFocus: dailyFocus,
      // We explicitly set the hand to null/undefined so the user must choose one.
      hand: undefined, 
    };
    
    // Save this pre-populated data to localStorage so the reading page can pick it up.
    localStorage.setItem('palmReadingFormData', JSON.stringify(newReadingData));
  
    // Redirect to the main page to start the image upload and reading flow.
    router.push('/');
  };

  const animationProps = {
    initial: { opacity: 0, y: 50 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.5, ease: 'easeOut' },
  };

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12 flex-grow">
        <div className="max-w-4xl mx-auto space-y-8">
          <motion.div {...animationProps} className="mb-8">
            <h1 className="font-headline text-4xl md:text-5xl">Welcome Back, {userProfile?.displayName || user.email}</h1>
            <p className="text-lg text-accent mt-2">Your journey continues. What answers do you seek today?</p>
          </motion.div>

          <motion.div {...animationProps} >
            <Card className="bg-primary/10 border-primary shadow-lg">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <Hand className="h-10 w-10 text-primary" />
                  <div>
                    <h2 className="font-headline text-2xl">Start Your Free Daily Reading</h2>
                    <p className="text-foreground">A new destiny awaits every day. First, select your focus.</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <Select onValueChange={setDailyFocus} value={dailyFocus}>
                      <SelectTrigger className="flex-grow text-lg py-6">
                          <SelectValue placeholder="What do you want to focus on today?" />
                      </SelectTrigger>
                      <SelectContent>
                          {readingFocusOptions.map(opt => (
                              <SelectItem key={opt.value} value={opt.value} className="text-lg">
                                  <div className="flex items-center gap-2">
                                      <opt.icon className="w-4 h-4" />
                                      {opt.label}
                                  </div>
                              </SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
                  <Button size="lg" onClick={handleStartNewReading} className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg shadow-md w-full sm:w-auto" disabled={!dailyFocus || !isProfileComplete}>
                    Get My Daily Read <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
                {!isProfileLoading && !isProfileComplete && (
                    <Alert variant="default" className="mt-4 bg-accent/10 border-accent/50 text-accent-foreground">
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        To get the most accurate daily reading, please <a href="#profile-section" className="font-bold underline">complete your profile</a> below first.
                      </AlertDescription>
                    </Alert>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...animationProps} id="reading-history" className="scroll-mt-20">
            <h3 className="font-headline text-3xl mb-4">Your Reading History</h3>
            {areReadingsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : readings && readings.length > 0 ? (
              <div className="space-y-4">
                {readings
                  .filter(r => r.submittedAt) 
                  .map((reading) => (
                    <ReadingHistoryItem key={reading.id} reading={reading} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">You have no past readings. Start your first one today!</p>
                </CardContent>
              </Card>
            )}
          </motion.div>
          
          <motion.div {...animationProps} id="profile-section" className="scroll-mt-20">
              <UserProfileForm 
                user={user} 
                profileData={userProfile} 
                latestReading={latestReading} 
                isLoading={isProfileLoading || isLatestReadingLoading} 
              />
          </motion.div>

        </div>
      </main>
    </>
  );
}

    

    