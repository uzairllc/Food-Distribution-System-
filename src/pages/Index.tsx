import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Heart, Users, Truck, Shield, ClipboardCheck, Building2, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const Index = () => {
  const { user, role } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="gradient-hero">
        <nav className="container mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Section */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Heart className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">Food Distribution</span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            {user && role ? (
              <Link to="/dashboard" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto">
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/auth" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto">Staff Login</Button>
              </Link>
            )}
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="hero" size="lg" className="w-full sm:w-auto">Register for Food Aid</Button>
            </Link>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-20 text-center">
          <div className="animate-slide-up">
            <h1 className="text-5xl md:text-6xl font-extrabold text-foreground mb-6 leading-tight">
              Food Distribution<br />
              <span className="text-primary">Management System</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Helping those in need with organized food package distribution. Register today to receive food assistance for you and your family.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  <ClipboardCheck className="mr-2 h-5 w-5" />
                  Register as Beneficiary
                </Button>
              </Link>
              <Link to="/status">
                <Button variant="outline" size="xl" className="w-full sm:w-auto">
                  Check Application Status
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-3xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Simple and transparent process to receive food assistance
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="shadow-card hover:shadow-elevated transition-shadow duration-300 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-accent mx-auto mb-4 flex items-center justify-center">
                  <ClipboardCheck className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl">1. Register</CardTitle>
                <CardDescription>
                  Fill out the registration form with your CNIC, name, contact, and family details
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="shadow-card hover:shadow-elevated transition-shadow duration-300 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-accent mx-auto mb-4 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl">2. Verification</CardTitle>
                <CardDescription>
                  Our team will review and verify your application within 24-48 hours
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="shadow-card hover:shadow-elevated transition-shadow duration-300 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-accent mx-auto mb-4 flex items-center justify-center">
                  <Truck className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl">3. Collect</CardTitle>
                <CardDescription>
                  Receive your token number and pickup date, then collect your food package
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 gradient-primary">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="animate-scale-in" style={{ animationDelay: '0.1s' }}>
              <Users className="w-12 h-12 mx-auto mb-4 text-primary-foreground opacity-90" />
              <div className="text-4xl font-bold text-primary-foreground mb-2">10,000+</div>
              <div className="text-primary-foreground/80">Families Helped</div>
            </div>
            <div className="animate-scale-in" style={{ animationDelay: '0.2s' }}>
              <Building2 className="w-12 h-12 mx-auto mb-4 text-primary-foreground opacity-90" />
              <div className="text-4xl font-bold text-primary-foreground mb-2">15+</div>
              <div className="text-primary-foreground/80">Distribution Centers</div>
            </div>
            <div className="animate-scale-in" style={{ animationDelay: '0.3s' }}>
              <Heart className="w-12 h-12 mx-auto mb-4 text-primary-foreground opacity-90" />
              <div className="text-4xl font-bold text-primary-foreground mb-2">50,000+</div>
              <div className="text-primary-foreground/80">Packages Distributed</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-card border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">Food Distribution System</span>
          </div>
          <p className="text-muted-foreground text-sm">
            Serving the community with dignity and compassion
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;