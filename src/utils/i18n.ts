import i18n from "i18next";
import { initReactI18next } from "react-i18next";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          about: {
            title: "About CarDoxa",
            heroTitle: "We believe every car",
            heroTitleRest: "buyer deserves the truth.",
            heroSubtitle: "CarDoxa was founded with a single mission: to make vehicle history transparent and accessible to everyone. No more guessing, no more hidden surprises.",
            storyTitle: "Our Story",
            storySubtitle: "Built by car enthusiasts, for car buyers.",
            storyPara1: "We started CarDoxa after experiencing firsthand the frustration of buying a used car without reliable information. Too many buyers were being misled by incomplete or fabricated vehicle histories.",
            storyPara2: "Our team combines expertise in automotive data, software engineering, and consumer protection to deliver a service that puts power back in the buyer's hands.",
            storyPara3: "Today, CarDoxa serves thousands of customers who trust us to provide the clarity they need before making one of life's biggest purchases.",
            valuesTitle: "Our Values",
            valuesSubtitle: "What drives us every day.",
            values: {
              Transparency: {
                title: "Transparency",
                description: "Every report we generate is built on verified data sources. No hidden fees, no misleading information."
              },
              Accuracy: {
                title: "Accuracy",
                description: "We cross-reference multiple databases to ensure the vehicle history we deliver is as complete as possible."
              },
              CustomerFirst: {
                title: "Customer First",
                description: "Our platform is designed around the needs of real car buyers — fast, simple, and trustworthy."
              },
              Innovation: {
                title: "Innovation",
                description: "We continuously improve our technology to provide deeper insights and a better user experience."
              }
            }
          },
          checkout: {
            secureCheckout: "Secure Checkout",
            unlockReports: "Complete your purchase to unlock detailed vehicle history reports instantly.",
            redirecting: "You will be redirected to Paystack's secure checkout flow to complete your payment via Card, Bank Transfer, or Mobile Money.",
            comingSoon: "Coming Soon",
            cryptoInDev: "Crypto payments are currently in development. Please use Paystack for now.",
            sslSecured: "SSL Secured Payment",
            satisfactionGuarantee: "100% Satisfaction Guarantee",
            orderSummary: "Order Summary",
            subtotal: "Subtotal",
            tax: "Tax",
            total: "Total",
            agreement: "By completing your purchase, you agree to our Terms of Service and NMVTIS Consumer Information disclosure.",
            loading: "Loading..."
          },
          compare: {
            title: "CarDoxa Compare",
            vin: "VIN",
            battle: "Battle.",
            subtitle: "Compare two vehicles side by side. Specs, safety, history — everything you need to make the right choice."
          },
          compareResults: {
            vehicleA: "Vehicle A",
            vehicleB: "Vehicle B",
            premiumComparison: "Premium Comparison",
            unlockTitle: "Unlock Full History Comparison",
            unlockDesc: "Get detailed accident history, title records, odometer readings, insurance claims, and ownership history for both vehicles. Includes downloadable PDF reports.",
            savePercent: "Save 27%",
            unlockButton: "Unlock Full Comparison",
            includesReports: "Includes 2 full ClearVin reports + side-by-side analysis",
            undecided: "Still undecided?",
            undecidedDesc: "Get the full history for both vehicles for one low price",
            getReportButton: "Get Full Battle Report",
            categories: {
              general: "General Information",
              powertrain: "Engine & Powertrain",
              safety: "Safety & Recalls",
              premium: "History & Ownership"
            },
            labels: {
              year: "Year",
              make: "Make",
              model: "Model",
              trim: "Trim",
              style: "Body Style",
              doors: "Doors",
              madeIn: "Made In",
              manufacturer: "Manufacturer",
              engine: "Engine",
              horsepower: "Horsepower",
              cylinders: "Cylinders",
              displacement: "Displacement (L)",
              transmission: "Transmission",
              driveType: "Drive Type",
              fuelType: "Fuel Type",
              recallCount: "Open Recalls",
              accidents: "Accident History",
              titleBrand: "Title Records",
              odometer: "Mileage Records"
            },
            values: {
              na: "N/A",
              recordsFound: "Records Found",
              noneFound: "None Found",
              verified: "Verified"
            }
          },
          contact: {
            title: "Contact Us",
            subtitle: "Get in touch.",
            description: "Have a question about our reports, need help with your account, or want to explore partnership opportunities? We'd love to hear from you.",
            details: "Details",
            sendMessage: "Send a Message",
            name: "Name",
            email: "Email",
            subject: "Subject",
            message: "Message"
          },
          error: {
            wentWrong: "Something went wrong",
            unexpected: "Unexpected Error",
            description: "We encountered an unexpected issue. This has been logged and our team will look into it. You can try again or return to the homepage.",
            goHome: "Go Home"
          },
          notFound: {
            title: "Error 404",
            description: "The page you're looking for doesn't exist or has been moved. Let's get you back on track."
          },
          resetPassword: {
            loadingSession: "Loading recovery session...",
            title: "Reset Password",
            setNew: "Set a new password",
            newPass: "New Password",
            confirmPass: "Confirm Password"
          },
          privacy: {
            legalDoc: "Legal Documentation",
            title: "Privacy Policy",
            lastUpdated: "Last updated: April 19, 2026",
            sec1Title: "1. Information We Collect",
            sec1Intro: "At CarDoxa, we collect information to provide better services to all our users. The types of personal information we collect include:",
            accountInfoLabel: "Account Information:",
            accountInfoText: " Name, email address, and profile settings when you register.",
            paymentInfoLabel: "Payment Information:",
            paymentInfoText: " Transaction details when you purchase reports (handled securely via Stripe/CoinPayments).",
            usageDataLabel: "Usage Data:",
            usageDataText: " VIN numbers searched, report history, and interaction with our platform.",
            techDataLabel: "Technical Data:",
            techDataText: " IP address, browser type, and device information for security and analytics.",
            sec2Title: "2. How We Use Information",
            sec2Intro: "We use the collected information for purposes including:",
            use1: "To provide and maintain our vehicle history reporting service.",
            use2: "To process your transactions and manage your account balance.",
            use3: "To notify you about changes to our service or security alerts.",
            use4: "To improve our platform's performance and user experience.",
            use5: "To communicate with you regarding support or promotional offers (with your consent).",
            sec3Title: "3. Data Sharing and Disclosure",
            sec3Intro: "We do not sell your personal information to third parties. We may share data with:",
            serviceProvidersLabel: "Service Providers:",
            serviceProvidersText: " Partners who help us decode VINs and process payments.",
            legalReqLabel: "Legal Requirements:",
            legalReqText: " If required by law or to protect the rights and safety of CarDoxa and its users.",
            sec4Title: "4. Data Security",
            sec4Text: "We implement industry-standard security measures to protect your information. Your account is protected by encrypted passwords, and all transactions are handled via secure, encrypted channels.",
            sec5Title: "5. Your Rights",
            sec5Text: "Depending on your location, you may have rights to access, correct, or delete your personal data. You can manage your profile settings directly in the CarDoxa dashboard or contact us for assistance.",
            sec6Title: "6. Contact Us",
            sec6Text: "If you have any questions about this Privacy Policy, please contact our data protection team via the contact page."
          },
          terms: {
            legalDoc: "Legal Documentation",
            title: "Terms of Service",
            lastUpdated: "Last updated: April 19, 2026",
            sec1Title: "1. Acceptance of Terms",
            sec1Text: "By accessing and using CarDoxa, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. These terms apply to all visitors, users, and others who access the Service.",
            sec2Title: "2. Description of Service",
            sec2Text: "CarDoxa provides vehicle history reports, VIN decoding, and market value estimations based on third-party data sources. We do not own the vehicles listed and are not responsible for the actual condition of any vehicle.",
            sec3Title: "3. User Responsibilities",
            sec3Text: "You represent that you are of legal age to form a binding contract. You agree to:",
            sec3Bullets: {
              bullet1: "Provide accurate information during account registration.",
              bullet2: "Maintain the confidentiality of your account credentials.",
              bullet3: "Use the reports for personal or legitimate business evaluation purposes only.",
              bullet4: "Not attempt to crawl, scrape, or reverse-engineer our platform."
            },
            sec4Title: "4. Accuracy of Information",
            sec4Text: "Vehicle history reports are generated from data aggregated from various public and private sources (e.g., NHTSA, NMVTIS). While we strive for accuracy, CarDoxa does not guarantee that the information is 100% complete or current. We strongly recommend a physical inspection by a qualified mechanic before any vehicle purchase.",
            sec5Title: "5. Payments and Credits",
            sec5Text: "Credits purchased on CarDoxa are non-refundable unless specified otherwise by local law. Reports are provided on a \"per-credit\" basis and remain accessible in your dashboard for the duration specified in your plan.",
            sec6Title: "6. Limitation of Liability",
            sec6Text: "In no event shall CarDoxa be liable for any indirect, incidental, special, or consequential damages resulting from the use or inability to use the Service, including but not limited to financial loss from vehicle purchases.",
            sec7Title: "7. Changes to Terms",
            sec7Text: "We reserve the right to modify these terms at any time. We will provide notice of significant changes by updating the \"Last updated\" date or via email."
          },
          auth: {
            verifyEmail: "Verify Your Email",
            enterCode: "Enter verification code",
            sentCodeTo: "We sent an 8-digit code to",
            enterBelowToVerify: "Enter it below to verify your account.",
            verifying: "Verifying...",
            verifyAccount: "Verify Account",
            resendCodeIn: "Resend code in",
            resendCode: "Resend Code",
            resetLinkSent: "Reset Link Sent",
            checkInbox: "Check your inbox",
            sentResetLinkTo: "We sent a password reset link to",
            clickLinkToSet: "Click the link to set a new password.",
            close: "Close",
            or: "or",
            backToLogin: "Back to login",
            resetPassword: "Reset password",
            enterEmailReset: "Enter your email and we'll send a reset link.",
            signinTitle: "Sign in to CarDoxa",
            signupTitle: "Create an account",
            signinSubtitle: "Welcome back! Please enter your details.",
            signupSubtitle: "Join us carefully to unlock full vehicle reports.",
            signIn: "Sign In",
            signUp: "Sign Up",
            email: "Email",
            fullName: "Full Name",
            password: "Password",
            forgotPassword: "Forgot password?",
            pleaseWait: "Please wait...",
            sendResetLink: "Send Reset Link",
            createAccount: "Create Account",
            continueWithGoogle: "Continue with Google",
            continueWithApple: "Continue with Apple",
            connecting: "Connecting..."
          },
          compareSearch: {
            title: "VIN Battle — Compare Two Vehicles",
            vehicleA: "Vehicle A",
            vehicleB: "Vehicle B",
            placeholder: "Enter 17-character VIN",
            carA: "CAR A",
            carB: "CAR B",
            scanning: "Scanning Both Vehicles",
            compareBtn: "Compare Vehicles",
            description: "Enter two VINs to see a side-by-side comparison of vehicle specs, history, and safety data. Free preview uses ClearVin data. Full comparison unlocks detailed ClearVin reports.",
            errors: {
              invalidFormat: "Both VINs must be exactly 17 valid characters (A-Z, 0-9, excluding I, O, Q).",
              sameVin: "Please enter two different VINs to compare.",
              cannotDecodeA: "Could not decode Vehicle A. Please check the VIN.",
              cannotDecodeB: "Could not decode Vehicle B. Please check the VIN.",
              failed: "Failed to decode one or both VINs. Please try again."
            }
          },
          vinSearch: {
            title: "Vehicle Lookup",
            label: "VIN Number",
            placeholder: "Enter 17-character VIN",
            scanning: "Scanning Databases",
            runCheck: "Run Full Check",
            description: "Sources include ClearVin, NMVTIS, insurance databases, and auction records. Find your VIN on the dashboard, door jamb, or vehicle documents.",
            errors: {
              invalidFormat: "VIN must be exactly 17 valid characters (A-Z, 0-9, excluding I, O, Q).",
              cannotDecode: "Could not decode this VIN. Please check and try again.",
              failed: "Failed to decode VIN. Please try again."
            }
          },
          hero: {
            titlePart1: "Don't",
            titlePart2: "buy",
            titleItalic: "blind.",
            description: "Too many car buyers in Nigeria unknowingly purchase accidented, tampered, or rolled-back vehicles. CarDoxa helps you uncover hidden history before you pay.",
            stats: [
              { value: "US & CA", label: "Vehicle Data" },
              { value: "Official", label: "Auction Records" }
            ]
          },
          faq: {
            title: "FAQ",
            got: "Got",
            questions: "questions?",
            subtext: "Everything you need to know about our vehicle history reports.",
            stillNeedHelp: "Still need help?",
            contactSupport: "Contact support",
            items: [
              {
                question: "Why should I check a VIN before buying an imported car in Africa?",
                answer: "Many vehicles sold in Africa are imported from the USA and Canada. These cars may have hidden histories including accidents, flood damage, salvage titles, or odometer rollbacks. A VIN check reveals the complete history before it reaches African shores, protecting you from costly surprises."
              },
              {
                question: "What countries in Africa does CarDoxa cover?",
                answer: "CarDoxa serves car buyers across all African countries including Nigeria, Kenya, Ghana, South Africa, and more. Our reports specifically cover vehicles imported from the USA and Canada—the primary sources for many African markets."
              },
              {
                question: "How do I find the VIN on an imported vehicle?",
                answer: "The VIN is a unique 17-character code found on the dashboard (visible through the windshield), driver's side door jamb, or on import documents. For vehicles at auction or with dealers, always request the VIN before purchase and verify it matches the paperwork."
              },
              {
                question: "What does your report reveal about US and Canadian auction vehicles?",
                answer: "Our reports show complete auction history including photos from major North American auto auctions like Copart, IAAI, and Manheim. You'll see the condition grade, damage type (front-end, flood, etc.), final bid price, and whether the vehicle was declared a total loss."
              },
              {
                question: "Can you detect odometer rollback on imported cars?",
                answer: "Yes! Odometer fraud is common with imported vehicles. Our reports track mileage readings from multiple North American checkpoints—service records, state inspections, and sales—to flag any discrepancies or rollbacks before the car was shipped to Africa."
              },
              {
                question: "What's the difference between salvage, rebuilt, and clean titles?",
                answer: "A clean title means no major damage. A salvage title indicates the vehicle was declared a total loss by insurance. A rebuilt title means a salvage vehicle was repaired and passed inspection. Many salvage/rebuilt vehicles from North America are exported to Africa—our reports clearly identify title status."
              },
              {
                question: "How quickly will I receive my report?",
                answer: "Reports are generated instantly. Once your payment is confirmed, the full history report is immediately available on your dashboard and ready to download as a PDF."
              },
              {
                question: "Is CarDoxa different from free VIN decoders?",
                answer: "Absolutely. Free VIN decoders only show basic manufacturing specs. CarDoxa leverages ClearVin to pull official DMV, insurance, and auction records directly from the USA and Canada to reveal accidents, title problems, theft records, and true mileage."
              }
            ]
          },
          features: {
            title: "Why Choose Us",
            headingMain: "Why smart",
            headingSub: "buyers start",
            headingItalic: "here.",
            subtext: "A vehicle history report is your first line of defense. Know what you're buying before you spend a dime.",
            items: [
              {
                title: "Avoid Expensive Mistakes",
                description: "Spot past damage, mileage clocking, or hidden issues early – and walk away from money pits."
              },
              {
                title: "Find the Right Car Faster",
                description: "Avoid pointless test drives by checking facts online and only inspecting worthy vehicles."
              },
              {
                title: "Know More, Pay Less",
                description: "Learn the car's story, know more than the seller expects, and negotiate a better price."
              },
              {
                title: "Full History Report",
                description: "Get comprehensive details including ownership, accidents, title status, and service records."
              },
              {
                title: "Recall Alerts",
                description: "Check if the vehicle has any open safety recalls that haven't been addressed yet."
              },
              {
                title: "Specs & Equipment",
                description: "Verify the exact specifications, factory equipment, and optional features installed."
              }
            ]
          },
          howItWorks: {
            title: "How It Works",
            headingMain: "Three",
            headingSub: "steps to",
            headingItalic: "clarity.",
            subtext: "From VIN to full report in under 3 seconds. No fluff, no waiting.",
            steps: [
              {
                number: "01",
                title: "Enter Your VIN",
                description: "Find the 17-character VIN on the dashboard or door frame and enter it in our search."
              },
              {
                number: "02",
                title: "We Scan Databases",
                description: "Our system checks multiple data sources including government records and insurance databases."
              },
              {
                number: "03",
                title: "Get Your Report",
                description: "Receive a comprehensive report with the vehicle's complete history in seconds."
              }
            ]
          },
          pricing: {
            title: "Pricing",
            headingMain: "Transparent.",
            headingItalic: "No surprises.",
            subtext: "Choose the plan that fits your needs. Every plan comes with our accuracy guarantee.",
            secureFooter: "All payments are secure and encrypted. 30-day money-back guarantee.",
            plans: {
              basic: {
                name: "Basic",
                description: "Quick overview for any vehicle",
                cta: "Get Free Report",
                period: "free",
                features: [
                  "Basic Vehicle Summary",
                  "VIN Verification",
                  "Model & Year Info",
                  "Basic Title Check",
                  "Limited to 1 Report/Month"
                ]
              },
              single: {
                name: "Single Report",
                description: "Perfect for checking one vehicle",
                cta: "Get Report",
                period: "one-time",
                features: [
                  "1 Vehicle History Report",
                  "Accident & Damage History",
                  "Title Information",
                  "Mileage Verification",
                  "Ownership Records",
                  "7-Day Access to Report"
                ]
              },
              multi: {
                name: "Multi Check",
                description: "Best for serious car shoppers",
                cta: "Get 5 Reports",
                period: "one-time",
                features: [
                  "5 Vehicle History Reports",
                  "Everything in Single Report",
                  "Recall Information",
                  "Market Value Estimate",
                  "Service History",
                  "30-Day Access to Reports",
                  "Priority Support"
                ]
              },
              dealer: {
                name: "Dealer Pro",
                description: "For dealerships & professionals",
                cta: "Start Free Trial",
                period: "per month",
                features: [
                  "Unlimited Reports",
                  "Everything in Multi Check",
                  "API Access",
                  "Branded Report PDFs",
                  "Team Management",
                  "Dedicated Account Manager",
                  "Custom Integrations"
                ]
              }
            }
          },
          testimonials: {
            title: "Testimonials",
            headingMain: "Trusted by",
            headingSub: "buyers across",
            headingItalic: "Africa.",
            subtext: "Real stories from real buyers who avoided costly mistakes with our reports.",
            items: [
              {
                name: "Adebayo Ogundimu",
                location: "Lagos, Nigeria",
                avatar: "AO",
                text: "Saved me from buying a salvage title car from the US. The report showed accident history the seller never mentioned. Best ₦15,000 I've ever spent!"
              },
              {
                name: "Kwame Asante",
                location: "Accra, Ghana",
                avatar: "KA",
                text: "Finally a service that understands African car buyers. The import history feature helped me verify the auction records before paying."
              },
              {
                name: "Fatima Mbeki",
                location: "Johannesburg, South Africa",
                avatar: "FM",
                text: "I've used this for 3 cars now. Each time it revealed things the dealers tried to hide. Essential for anyone buying imported vehicles."
              },
              {
                name: "Emmanuel Chukwu",
                location: "Abuja, Nigeria",
                avatar: "EC",
                text: "The mileage verification caught a rolled-back odometer. Would have lost millions of Naira without this report. Highly recommended!"
              },
              {
                name: "Amara Diallo",
                location: "Dakar, Senegal",
                avatar: "AD",
                text: "Quick, detailed, and accurate. Got my report in seconds and it had everything - from accidents to previous owners. A must-have tool."
              },
              {
                name: "Joseph Kamau",
                location: "Nairobi, Kenya",
                avatar: "JK",
                text: "Was about to buy a Toyota from Dubai. The report showed flood damage history. Dodged a bullet thanks to this service!"
              }
            ]
          },
          footer: {
            description: "Your trusted partner for vehicle history reports. We help you make informed decisions when buying used cars.",
            madeWithCare: "Made with care for car buyers everywhere",
            allRightsReserved: "All rights reserved.",
            sections: {
              product: "Product",
              company: "Company",
              legal: "Legal"
            },
            links: {
              features: "Features",
              pricing: "Pricing",
              howitworks: "How it Works",
              faq: "FAQ",
              aboutus: "About Us",
              contact: "Contact",
              privacypolicy: "Privacy Policy",
              termsofservice: "Terms of Service"
            }
          },
          header: {
            title: "CarDoxa",
            login: "Login",
            signup: "Sign Up",
            signout: "Sign Out",
            myReports: "My Reports",
            settings: "Settings",
            checksRemaining: "{{count}} checks remaining",
            checksRemaining_one: "1 check remaining",
            nav: {
              compare: "Compare",
              about: "About",
              howitworks: "How it Works",
              pricing: "Pricing",
              contact: "Contact"
            }
          },
          profileDropdown: {
            checks: "{{count}} checks",
            checks_one: "1 check",
            vinChecks: "VIN Checks",
            signOut: "Sign Out",
            menu: {
              reporthistory: "Report History",
              comparevehicles: "Compare Vehicles",
              buychecks: "Buy Checks",
              accountsettings: "Account Settings",
              helpsupport: "Help & Support"
            }
          },
          dashboard: {
            menu: "Menu",
            generateReport: "Generate new report",
            logout: "Log out",
            yourBalance: "Your Balance",
            reportsSuffix: "REPORTS",
            addCredits: "Add Credits",
            usageHistory: "Usage history",
            invoices: "Invoices",
            noInvoices: "No invoices yet",
            noInvoicesSub: "Invoice details will appear after the first purchase for transactions.",
            usageHistoryWill: "Usage history will appear here",
            deductedCredit: "Deducted 1 Report Credit",
            vinLabel: "VIN: ",
            noReports: "No reports found",
            noReportsSub: "You haven't generated any vehicle history reports yet. Enter a VIN above to start your first check.",
            vinNumber: "VIN Number",
            viewReport: "View Report",
            noBattles: "No battles found",
            noBattlesSub: "You haven't compared any vehicles yet. Go to the \"Compare VINs\" tab to start your first vehicle battle.",
            compareVins: "Compare VINs",
            comparisonBattle: "Comparison Battle",
            unlocked: "Unlocked",
            revisitBattle: "Revisit Battle",
            compareVehicles: "Compare Vehicles",
            compareVehiclesSub: "Compare two vehicles side by side. Decode specifications, safety details, and history to make an informed decision before you buy.",
            refillBalance: "Refill your balance",
            refillBalanceSub: "Choose a plan that fits your needs. Every plan comes with our accuracy guarantee and 24/7 priority support.",
            secureCheckout: "Secure Checkout",
            verifiedBy: "Verified by Paystack",
            visa: "VISA",
            mastercard: "MASTERCARD",
            bitcoin: "BITCOIN",
            profileInfo: "Profile Information",
            emailAddress: "Email Address",
            emailNoChange: "Email cannot be changed currently.",
            fullName: "Full Name",
            security: "Security",
            changePassword: "Change Password",
            sendResetSub: "We will send a password reset link to your email.",
            sendReset: "Send Reset Link",
            loading: "Loading...",
            fullNamePlaceholder: "Enter your name",
            saving: "Saving...",
            saveChanges: "Save Changes",
            nav: {
              purchase: "Purchase reports",
              reports: "My reports",
              battles: "My Battles",
              compare: "Compare VINs",
              transactions: "Transactions",
              settings: "Settings",
              dashboard: "Dashboard"
            }
          },
          vinResultModal: {
            reportTitle: "Vehicle Intelligence Report",
            vinDecoded: "VIN Decoded",
            downloadPdf: "Download PDF",
            specs: "Vehicle Specifications",
            photosAvailable: "{{count}} photos available",
            photosAvailable_one: "1 photo available",
            msrp: "MSRP",
            invoice: "Invoice",
            sources: "Data sources: ClearVin API",
            needFullHistory: "Need full accident & title history?",
            getFullReportBtn: "Get Full Report",
            loading: "Loading...",
            clear: "CLEAR",
            safetyRecalls: "Safety Recalls",
            recordsFound: "{{count}} RECORDS FOUND",
            recordsFound_one: "1 RECORD FOUND",
            noRecalls: "No recalls on record",
            noRecallsDesc: "Based on ClearVin data for this vehicle. Always check with the manufacturer for the most up-to-date information.",
            getFullReport: "Get Full History Report",
            getFullReportSub: "Accidents, title records, ownership & more (Cost: 1 Credit)",
            getReportBtn: "Get Report",
            auctionRecord: "{{count}} Auction Records Found",
            auctionRecord_one: "1 Auction Record Found",
            auctionRecordDesc: "This vehicle has appeared in salvage or insurance auction records. Get the full report to see details.",
            errors: {
              signInRequired: "Sign In Required",
              signInRequiredSub: "You must be logged in to purchase a full history report.",
              signInUpBtn: "Sign In / Sign Up",
              insufficientCredits: "Insufficient Credits",
              insufficientCreditsSub: "You need at least 1 credit to generate a full report.",
              buyCreditsBtn: "Buy Credits",
              apiError: "Failed to Fetch Report",
              apiErrorSub: "There was an issue processing your request with ClearVin. Please try again later."
            },
            categories: {
              general: "General",
              engine: "Engine & Powertrain",
              manufacturing: "Manufacturing",
              safety: "Safety Systems",
              other: "Other"
            },
            pdf: {
              reportTitle: "Vehicle History Report",
              generated: "Generated",
              summary: "Summary",
              risk: "Risk",
              remedy: "Remedy"
            }
          }
        }
      }
    },
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;

