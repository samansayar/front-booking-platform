"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"

interface BaseProps {
    children: React.ReactNode
}

interface RootCredenzaProps extends BaseProps {
    open?: boolean
    onOpenChange?: (open: boolean) => void
}

interface CredenzaProps extends BaseProps {
    className?: string
    asChild?: true
}

// Hook برای مدیریت کیبورد موبایل
const useKeyboardHandler = () => {
    const [keyboardHeight, setKeyboardHeight] = React.useState(0);
    const [isKeyboardOpen, setIsKeyboardOpen] = React.useState(false);

    React.useEffect(() => {
        // فقط در محیط مرورگر
        if (typeof window === 'undefined') return;

        // تشخیص اینکه آیا دستگاه موبایل است
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return;

        // تعریف اندازه اصلی صفحه
        const initialHeight = window.innerHeight;

        // تابع برای تشخیص تغییر سایز
        const handleResize = () => {
            // اگر ارتفاع کمتر شد، یعنی کیبورد باز شده
            const newHeight = window.innerHeight;
            const heightDiff = initialHeight - newHeight;

            if (heightDiff > 150) {
                // کیبورد باز شده
                setIsKeyboardOpen(true);
                setKeyboardHeight(heightDiff);
            } else {
                // کیبورد بسته شده
                setIsKeyboardOpen(false);
                setKeyboardHeight(0);
            }
        };

        // برای iOS با استفاده از VisualViewport API
        if ('visualViewport' in window && window.visualViewport) {
            const handleViewportResize = () => {
                const heightDiff = initialHeight - window.visualViewport!.height;
                if (heightDiff > 150) {
                    setIsKeyboardOpen(true);
                    setKeyboardHeight(heightDiff);
                } else {
                    setIsKeyboardOpen(false);
                    setKeyboardHeight(0);
                }
            };

            window.visualViewport.addEventListener('resize', handleViewportResize);

            return () => {
                window.visualViewport.removeEventListener('resize', handleViewportResize);
            };
        } else {
            // برای سایر دستگاه‌ها با استفاده از resize
            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
            };
        }
    }, []);

    return { isKeyboardOpen, keyboardHeight };
};

const CredenzaContext = React.createContext<{
    isDesktop: boolean;
    isKeyboardOpen: boolean;
    keyboardHeight: number;
}>({
    isDesktop: false,
    isKeyboardOpen: false,
    keyboardHeight: 0,
});

const useCredenzaContext = () => {
    const context = React.useContext(CredenzaContext);
    if (!context) {
        throw new Error(
            "Credenza components cannot be rendered outside the Credenza Context",
        );
    }
    return context;
};

const Credenza = ({ children, ...props }: RootCredenzaProps) => {
    const isDesktop = useMediaQuery("(min-width: 768px)");
    const { isKeyboardOpen, keyboardHeight } = useKeyboardHandler();
    const Credenza = isDesktop ? Dialog : Drawer;

    // CSS متغیر برای تنظیم ارتفاع در زمان باز بودن کیبورد
    React.useEffect(() => {
        if (typeof document !== 'undefined') {
            if (isKeyboardOpen) {
                document.documentElement.style.setProperty('--keyboard-height', `${keyboardHeight}px`);
            } else {
                document.documentElement.style.removeProperty('--keyboard-height');
            }
        }
    }, [isKeyboardOpen, keyboardHeight]);

    return (
        <CredenzaContext.Provider value={{ isDesktop, isKeyboardOpen, keyboardHeight }}>
            {/* کامپوننت استایل‌های کیبورد */}
            {!isDesktop && <KeyboardStyles />}

            <Credenza
                {...props}
                {...(!isDesktop && {
                    autoFocus: true,
                    // اگر کیبورد باز است، تغییرات اضافی اعمال کنید
                    shouldScaleBackground: !isKeyboardOpen
                })}
            >
                {children}
            </Credenza>
        </CredenzaContext.Provider>
    );
};


const CredenzaTrigger = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop } = useCredenzaContext();
    const CredenzaTrigger = isDesktop ? DialogTrigger : DrawerTrigger;

    return (
        <CredenzaTrigger className={className} {...props}>
            {children}
        </CredenzaTrigger>
    );
};

const CredenzaClose = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop } = useCredenzaContext();
    const CredenzaClose = isDesktop ? DialogClose : DrawerClose;

    return (
        <CredenzaClose className={className} {...props}>
            {children}
        </CredenzaClose>
    );
};

const CredenzaContent = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop, isKeyboardOpen, keyboardHeight } = useCredenzaContext();
    const CredenzaContent = isDesktop ? DialogContent : DrawerContent;

    // استایل‌های مخصوص برای حالت باز بودن کیبورد
    const keyboardAdjustedStyles = React.useMemo(() => {
        if (!isKeyboardOpen || isDesktop) return "";

        return cn(
            "transform-gpu", // برای افزایش کارایی
            "transition-transform duration-200 ease-out", // انیمیشن نرم
            "max-h-[calc(100vh-var(--keyboard-height,0px))]" // ارتفاع تنظیم‌شده
        );
    }, [isKeyboardOpen, isDesktop]);

    return (
        <CredenzaContent
            className={cn(keyboardAdjustedStyles, className)}
            {...props}
            // این ویژگی مدیریت فوکوس را بهبود می‌بخشد
            onOpenAutoFocus={(e) => {
                // برای موبایل‌ها، اگر کیبورد باز است، از فوکوس خودکار جلوگیری کنید
                if (!isDesktop && isKeyboardOpen) {
                    e.preventDefault();
                }
            }}
        >
            {children}
        </CredenzaContent>
    );
};

const CredenzaDescription = ({
    className,
    children,
    ...props
}: CredenzaProps) => {
    const { isDesktop } = useCredenzaContext();
    const CredenzaDescription = isDesktop ? DialogDescription : DrawerDescription;

    return (
        <CredenzaDescription className={className} {...props}>
            {children}
        </CredenzaDescription>
    );
};

// Style کلی برای بهبود تجربه کاربری در حالت کیبورد باز
const KeyboardStyles = () => {
    const { isKeyboardOpen, keyboardHeight } = useCredenzaContext();

    React.useEffect(() => {
        if (typeof document === 'undefined') return;

        // اضافه کردن کلاس به body برای مدیریت سراسری حالت کیبورد
        if (isKeyboardOpen) {
            document.body.classList.add('keyboard-open');
        } else {
            document.body.classList.remove('keyboard-open');
        }

        // اضافه کردن استایل‌های پویا
        const style = document.createElement('style');
        style.id = 'credenza-keyboard-styles';
        style.innerHTML = `
      :root {
        --keyboard-height: ${keyboardHeight}px;
      }

      /* استایل‌های ویژه برای حالت کیبورد باز */
      .keyboard-open .drawer-content,
      .keyboard-open [data-radix-popper-content-wrapper] {
        transform: translateY(calc(-1 * min(120px, var(--keyboard-height) * 0.4)));
        transition: transform 0.2s ease-out;
        max-height: calc(100vh - var(--keyboard-height) - env(safe-area-inset-top, 0px));
      }

      /* بهبود استایل فیلدهای ورودی در حالت کیبورد باز */
      .keyboard-open input:focus,
      .keyboard-open textarea:focus {
        position: relative;
        z-index: 20;
      }
    `;

        // حذف استایل قبلی اگر وجود داشت
        const oldStyle = document.getElementById('credenza-keyboard-styles');
        if (oldStyle) {
            oldStyle.remove();
        }

        // اضافه کردن استایل جدید
        if (isKeyboardOpen) {
            document.head.appendChild(style);
        }

        return () => {
            // پاکسازی
            document.body.classList.remove('keyboard-open');
            style.remove();
        };
    }, [isKeyboardOpen, keyboardHeight]);

    return null;
};

const CredenzaHeader = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop } = useCredenzaContext();
    const CredenzaHeader = isDesktop ? DialogHeader : DrawerHeader;

    return (
        <CredenzaHeader className={className} {...props}>
            {children}
        </CredenzaHeader>
    );
};

const CredenzaTitle = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop } = useCredenzaContext();
    const CredenzaTitle = isDesktop ? DialogTitle : DrawerTitle;

    return (
        <CredenzaTitle className={className} {...props}>
            {children}
        </CredenzaTitle>
    );
};

const CredenzaBody = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop, isKeyboardOpen } = useCredenzaContext();

    // استایل‌های پاسخگو برای حالت‌های مختلف
    const responsiveStyles = React.useMemo(() => {
        return cn(
            "px-4 md:px-0", // پدینگ پایه
            // اگر موبایل است و کیبورد باز است
            !isDesktop && isKeyboardOpen && [
                "overflow-y-auto",
                "overscroll-behavior-contain",
                "max-h-[min(60vh,calc(100vh-var(--keyboard-height,0px)-120px))]", // مقدار مناسب برای حالت کیبورد باز
            ],
            className
        );
    }, [isDesktop, isKeyboardOpen, className]);

    return (
        <div className={responsiveStyles} {...props}>
            {children}
        </div>
    );
};

const CredenzaFooter = ({ className, children, ...props }: CredenzaProps) => {
    const { isDesktop, isKeyboardOpen } = useCredenzaContext();
    const CredenzaFooter = isDesktop ? DialogFooter : DrawerFooter;

    // استایل‌های پاسخگو برای footer
    const footerStyles = React.useMemo(() => {
        return cn(
            // برای حالت موبایل، اگر کیبورد باز است
            !isDesktop && isKeyboardOpen && [
                "sticky bottom-0",
                "bg-background/80 backdrop-blur-sm", // پس‌زمینه مات برای خوانایی بهتر
                "py-2 z-10", // فاصله و z-index مناسب
            ],
            // برای iOS، پدینگ امن منطقه
            !isDesktop && "pb-[env(safe-area-inset-bottom)]",
            className
        );
    }, [isDesktop, isKeyboardOpen, className]);

    return (
        <CredenzaFooter className={footerStyles} {...props}>
            {children}
        </CredenzaFooter>
    );
};

export {
    Credenza,
    CredenzaTrigger,
    CredenzaClose,
    CredenzaContent,
    CredenzaDescription,
    CredenzaHeader,
    CredenzaTitle,
    CredenzaBody,
    CredenzaFooter,

    // Export the context hook for advanced use cases
    useCredenzaContext,
}
