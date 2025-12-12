
import { BookOpen, Briefcase, Heart, Activity, Target, Star, User, HandHeart, Users, Milestone, PiggyBank, ShieldQuestion, PawPrint, Sparkles } from "lucide-react";
import * as z from "zod";

export const astrologicalSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

export const generateZodiacYears = () => {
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

export const birthYearSignOptions = generateZodiacYears();

export const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
export const dependentsOptions = ["Just myself for now", "My partner", "My children", "My family & loved ones"];
export const lifeStageOptions = ["Building my career", "Starting a family", "Planning for the future", "Enjoying the fruits of my labor"];
export const financialPathOptions = ["Fortifying My Foundations", "Cultivating Growth & Opportunity", "Designing My Legacy", "Engineering Financial Freedom"];
export const financialStyleOptions = ["The Steady Guardian (I prioritize safety and stability)", "The Balanced Builder (I'm comfortable with moderate risk for steady growth)", "The Daring Pioneer (I embrace higher risks for greater potential returns)"];
export const religions = ["Christianity", "Islam", "Hinduism", "Buddhism", "Judaism", "Spiritual but not religious", "Agnostic", "Atheist", "Prefer not to say"];
export const readingFocusOptions = [
    { value: "My Purpose", label: "My Purpose", icon: BookOpen },
    { value: "My Career & Ambition", label: "My Career & Ambition", icon: Briefcase },
    { value: "My Heart & Relationships", label: "My Heart & Relationships", icon: Heart },
    { value: "My Health & Wellness", label: "My Health & Wellness", icon: Activity },
    { value: "My Goals & Aspirations", label: "My Goals & Aspirations", icon: Target },
];


export type ReadingStep = 'sign' | 'birthYearSign' | 'gender' | 'dependents' | 'lifeStage' | 'financialPath' | 'financialStyle' | 'religion' | 'focus';

export const readingFormSchema = z.object({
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


export const stepConfig: Record<ReadingStep, { title: string; icon: React.ElementType; field: keyof z.infer<typeof readingFormSchema> }> = {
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

    