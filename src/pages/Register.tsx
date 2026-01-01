import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Heart, ArrowLeft, CheckCircle2, Users, Phone, MapPin, CreditCard } from "lucide-react";
import { z } from "zod";

const registrationSchema = z.object({
  cnic: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, "CNIC format should be XXXXX-XXXXXXX-X"),
  name: z.string().min(3, "Name must be at least 3 characters").max(100),
  phone: z.string().regex(/^03\d{9}$/, "Phone format should be 03XXXXXXXXX"),
  address: z.string().min(10, "Please enter complete address").max(500),
  city: z.string().min(2, "City is required").max(100),
  familyMembers: z.number().min(1).max(20),
  incomeLevel: z.enum(["very_low", "low", "middle"]),
});

const Register = () => {
  const [formData, setFormData] = useState({
    cnic: "",
    name: "",
    phone: "",
    address: "",
    city: "",
    familyMembers: 1,
    incomeLevel: "low" as "very_low" | "low" | "middle",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { toast } = useToast();

  const formatCNIC = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 5) return numbers;
    if (numbers.length <= 12) return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
    return `${numbers.slice(0, 5)}-${numbers.slice(5, 12)}-${numbers.slice(12, 13)}`;
  };

  const handleCNICChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCNIC(e.target.value);
    if (formatted.length <= 15) {
      setFormData({ ...formData, cnic: formatted });
    }
  };

  const validateForm = () => {
    try {
      registrationSchema.parse(formData);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const formattedErrors: Record<string, string> = {};
        err.errors.forEach((error) => {
          formattedErrors[error.path[0] as string] = error.message;
        });
        setErrors(formattedErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please check the form and fix the errors.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("beneficiaries").insert({
        cnic: formData.cnic,
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        family_members: formData.familyMembers,
        income_level: formData.incomeLevel,
      });

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Already Registered",
            description: "This CNIC is already registered in our system.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
      } else {
        setSuccess(true);
        toast({
          title: "Registration Successful",
          description: "Your application has been submitted for review.",
        });
      }
    } catch (err) {
      console.error("Registration error:", err);
      toast({
        title: "Registration Failed",
        description: "An error occurred. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen gradient-hero flex flex-col">
        <nav className="container mx-auto px-4 py-6">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </nav>

        <div className="flex-1 flex items-center justify-center px-4">
          <Card className="w-full max-w-md shadow-elevated animate-scale-in text-center">
            <CardHeader>
              <div className="w-20 h-20 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-primary" />
              </div>
              <CardTitle className="text-2xl text-primary">Registration Successful!</CardTitle>
              <CardDescription className="text-base">
                Your application has been submitted for review
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-accent rounded-xl p-4 text-left">
                <p className="font-medium text-foreground mb-2">What happens next?</p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Our team will verify your details within 24-48 hours</li>
                  <li>• Once approved, you will receive a token number</li>
                  <li>• A pickup date and center will be assigned</li>
                  <li>• Collect your food package on the given date</li>
                </ul>
              </div>
              <p className="text-sm text-muted-foreground">
                Check your status anytime using your CNIC number
              </p>
              <div className="flex gap-3">
                <Link to="/status" className="flex-1">
                  <Button variant="outline" className="w-full">Check Status</Button>
                </Link>
                <Link to="/" className="flex-1">
                  <Button className="w-full">Go Home</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      <nav className="container mx-auto px-4 py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 pb-10">
        <Card className="w-full max-w-xl shadow-elevated animate-slide-up">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary mx-auto mb-4 flex items-center justify-center">
              <Heart className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Beneficiary Registration</CardTitle>
            <CardDescription>
              Fill in your details to register for food assistance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cnic" className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-primary" />
                    CNIC Number
                  </Label>
                  <Input
                    id="cnic"
                    type="text"
                    placeholder="XXXXX-XXXXXXX-X"
                    value={formData.cnic}
                    onChange={handleCNICChange}
                    className={`h-12 ${errors.cnic ? "border-destructive" : ""}`}
                  />
                  {errors.cnic && <p className="text-sm text-destructive">{errors.cnic}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`h-12 ${errors.name ? "border-destructive" : ""}`}
                  />
                  {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="03XXXXXXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "").slice(0, 11) })}
                    className={`h-12 ${errors.phone ? "border-destructive" : ""}`}
                  />
                  {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city" className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    City
                  </Label>
                  <Input
                    id="city"
                    type="text"
                    placeholder="Enter your city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={`h-12 ${errors.city ? "border-destructive" : ""}`}
                  />
                  {errors.city && <p className="text-sm text-destructive">{errors.city}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Complete Address</Label>
                <Input
                  id="address"
                  type="text"
                  placeholder="House #, Street, Area"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className={`h-12 ${errors.address ? "border-destructive" : ""}`}
                />
                {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="familyMembers" className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Family Members
                  </Label>
                  <Select
                    value={formData.familyMembers.toString()}
                    onValueChange={(value) => setFormData({ ...formData, familyMembers: parseInt(value) })}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select number" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} {num === 1 ? "member" : "members"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="incomeLevel">Income Level</Label>
                  <Select
                    value={formData.incomeLevel}
                    onValueChange={(value: "very_low" | "low" | "middle") => setFormData({ ...formData, incomeLevel: value })}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select income level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="very_low">Very Low Income</SelectItem>
                      <SelectItem value="low">Low Income</SelectItem>
                      <SelectItem value="middle">Middle Income</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" className="w-full h-12" disabled={loading}>
                {loading ? "Submitting..." : "Submit Registration"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
