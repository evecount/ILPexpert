
import { BookHeart } from 'lucide-react';
import * as React from 'react';

const Logo = (props: React.SVGProps<SVGSVGElement>) => (
    <BookHeart className="h-10 w-10 text-primary" {...props} />
);

export default Logo;
