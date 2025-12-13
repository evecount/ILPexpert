
"use client";

import Link from 'next/link';
import Logo from '@/components/Logo';
import { useUser, useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { User, LogOut, Edit, LogIn } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { signOut } from 'firebase/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { GlowingButton } from '../ui/glowing-button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function Header() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      toast({ title: 'Signed Out', description: 'You have been successfully signed out.' });
      router.push('/');
    }
  };

  const renderUserActions = () => {
    // 1. While the user state is loading, show a skeleton placeholder.
    if (isUserLoading) {
      return <Skeleton className="h-10 w-10 rounded-full" />;
    }

    // 2. If the user is a permanent, registered user (not anonymous).
    if (user && !user.isAnonymous) {
      const userInitial = user.displayName?.charAt(0) || user.email?.charAt(0) || '?';
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-primary/50 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
            >
              <Avatar>
                {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
                <AvatarFallback>{userInitial.toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="sr-only">User Profile</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user.displayName || user.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard">
                <Edit className="mr-2 h-4 w-4" />
                <span>My Dashboard</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    
    // 3. If the user is an anonymous guest.
    if (user && user.isAnonymous) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-primary/50 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
            >
              <User />
              <span className="sr-only">Guest Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Guest</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/login">
                <LogIn className="mr-2 h-4 w-4" />
                <span>Sign In / Create Account</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>End Guest Session</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    
    // 4. Fallback for when there is no user at all (fully logged out).
    return (
       <div className="relative rounded-full p-[1px]">
        <div className="absolute inset-[-1000%] w-[400%] h-[400%] animate-[animated-border-glow_8s_linear_infinite] [animation-play-state:running]">
          <div
            className="absolute inset-0 w-full h-full rounded-full"
            style={{
              background:
                'conic-gradient(from 180deg at 50% 50%, hsl(var(--accent)) 0deg, hsl(var(--primary)) 180deg, hsl(var(--accent)) 360deg)',
            }}
          />
        </div>
        <Button asChild variant="outline" size="icon" className="relative z-10 w-10 h-10 rounded-full">
            <Link href="/login">
              <User />
              <span className="sr-only">Sign In</span>
            </Link>
        </Button>
      </div>
    );
  }

  return (
    <header className="py-4 px-4 md:px-6 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <span className="font-headline text-2xl font-bold tracking-wide">
            Palm Reading Club
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {renderUserActions()}
        </div>
      </div>
    </header>
  );
}

    