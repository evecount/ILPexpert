
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { Users, BookOpenText, TrendingUp, AlertTriangle, DollarSign, Gem, UserPlus, CalendarCheck, Scale, Briefcase, Calculator, Stethoscope, BrainCircuit, Dumbbell, Home, HeartHandshake } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

const trendingPassagesData = [
  { name: 'Psalm 91', reflections: 45, fill: 'hsl(var(--primary))' },
  { name: 'Psalm 23', reflections: 38, fill: 'hsl(var(--primary))' },
  { name: 'Matthew 11', reflections: 31, fill: 'hsl(var(--primary))' },
  { name: 'Isaiah 41', reflections: 25, fill: 'hsl(var(--primary))' },
  { name: 'Philippians 4', reflections: 19, fill: 'hsl(var(--primary))' },
];

const trendingThemes = ["Gratitude", "Anxiety about the future", "Seeking guidance", "Family", "Healing", "Strength", "Work stress"];

const upcomingAppointments = [
    { name: "Michael B.", time: "Tomorrow at 3:00 PM", initial: "MB" },
    { name: "Sarah L.", time: "Dec 18, 11:00 AM", initial: "SL" },
    { name: "David C.", time: "Dec 19, 4:30 PM", initial: "DC" },
    { name: "Jessica P.", time: "Dec 21, 9:00 PM", initial: "JP" },
]

const otherProfessions = [
    { name: "Financial Planners", icon: Gem },
    { name: "Lawyers", icon: Scale },
    { name: "Consultants", icon: Briefcase },
    { name: "Accountants", icon: Calculator },
    { name: "Doctors", icon: Stethoscope },
    { name: "Therapists", icon: BrainCircuit },
    { name: "Gym Instructors", icon: Dumbbell },
    { name: "Real Estate Agents", icon: Home },
]

export default function DashboardPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <Card className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 bg-card">
            <div className="mb-8 text-left">
                <h1 className="font-headline text-5xl md:text-6xl text-foreground">Pastor's Dashboard</h1>
                <p className="mt-2 font-serif text-2xl text-muted-foreground">
                    Anonymous Insights into the Heart of the Flock
                </p>
            </div>
            
            <div className="space-y-8">
                <Card className="bg-destructive/20 border-destructive">
                    <CardHeader className="flex-row items-center gap-4">
                        <AlertTriangle className="w-12 h-12 text-destructive" />
                        <div>
                            <CardTitle className="font-headline text-2xl text-destructive">Demonstration Only</CardTitle>
                            <CardDescription className="font-serif text-lg text-destructive/80">
                                This dashboard is a conceptual mock-up. All data shown is for illustrative purposes and is not real.
                            </CardDescription>
                        </div>
                    </CardHeader>
                </Card>

                <div className="space-y-4">
                    <h2 className="font-headline text-3xl text-foreground font-bold">Congregation Engagement</h2>
                    <div className="grid gap-6 md:grid-cols-3">
                        <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Active Members This Week</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">152</div>
                                <p className="text-xs text-muted-foreground">+12% from last week</p>
                            </CardContent>
                        </Card>
                        <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Reflections This Week</CardTitle>
                                <BookOpenText className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">489</div>
                                <p className="text-xs text-muted-foreground">+23% from last week</p>
                            </CardContent>
                        </Card>
                         <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Mid-Week Engagement</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">78%</div>
                                <p className="text-xs text-muted-foreground">Mainly between 7-9am</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="font-headline text-3xl text-foreground font-bold">Digital Ministry Metrics</h2>
                     <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Recurring Stewardship Support</CardTitle>
                                <HeartHandshake className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">965 Members</div>
                                <p className="text-xs text-muted-foreground">+31 this month</p>
                            </CardContent>
                        </Card>
                        <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">One-Time Gifts This Month</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">$1,280</div>
                                <p className="text-xs text-muted-foreground">via integrated giving</p>
                            </CardContent>
                        </Card>
                        <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pastoral Sessions Booked</CardTitle>
                                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">14</div>
                                <p className="text-xs text-muted-foreground">+3 from last week</p>
                            </CardContent>
                        </Card>
                         <Card className="shadow-none border bg-background">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Potential Lifetime Value</CardTitle>
                                <Gem className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">$250</div>
                                <p className="text-xs text-muted-foreground">per subscribing member</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                     <Card className="lg:col-span-2 shadow-none border bg-background">
                        <CardHeader>
                            <CardTitle className="font-headline text-3xl">Trending Scripture</CardTitle>
                            <CardDescription>Most frequently selected passages this week.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={trendingPassagesData} layout="vertical" margin={{ left: 10, right: 30 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={100} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        cursor={{ fill: 'hsl(var(--muted))' }}
                                        contentStyle={{ 
                                            background: 'hsl(var(--popover))', 
                                            color: 'hsl(var(--popover-foreground))',
                                            borderRadius: 'var(--radius)',
                                            border: '1px solid hsl(var(--border))'
                                        }}
                                    />
                                    <Bar dataKey="reflections" radius={[0, 4, 4, 0]}>
                                         <LabelList dataKey="reflections" position="right" offset={10} className="fill-foreground" fontSize={12} />
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                    <Card className="shadow-none border bg-background">
                        <CardHeader>
                            <CardTitle className="font-headline text-3xl">Congregation Themes</CardTitle>
                            <CardDescription>Common topics from anonymous reflections.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-3">
                                {trendingThemes.map((theme) => (
                                    <Badge key={theme} variant="secondary" className="text-lg py-1 px-3">
                                        {theme}
                                    </Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                
                <Card className="shadow-none border bg-background">
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl">Upcoming Pastoral Connections</CardTitle>
                        <CardDescription>A look at the personal connections made this week.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {upcomingAppointments.map((appt) => (
                            <div key={appt.name} className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50">
                                <Avatar>
                                    <AvatarFallback>{appt.initial}</AvatarFallback>
                                </Avatar>
                                <div className="flex-grow">
                                    <p className="font-semibold">{appt.name}</p>
                                    <p className="text-sm text-muted-foreground">{appt.time}</p>
                                </div>
                                <Button variant="ghost" size="sm">View Details</Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card className="shadow-none border bg-background">
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl">Platform Adaptability: Beyond Ministry</CardTitle>
                        <CardDescription>The core "insight engine" of this platform can be adapted for any professional service that requires deep client understanding before the first conversation.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-4">
                            {otherProfessions.map((prof) => (
                                <Badge key={prof.name} variant="outline" className="text-lg py-2 px-4 bg-background">
                                    <prof.icon className="w-5 h-5 mr-2 text-primary" />
                                    {prof.name}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </Card>
      </main>
    </>
  );
}
