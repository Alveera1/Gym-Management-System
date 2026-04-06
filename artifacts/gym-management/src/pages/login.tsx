import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLogin } from '@workspace/api-client-react';
import { Lock, Mail, Loader2 } from 'lucide-react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
        setLocation(data.user.role === 'admin' ? '/dashboard' : '/trainer-panel');
        toast({
          title: "Login Successful",
          description: `Welcome ${data.user.name}`,
        });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: "Invalid credentials",
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    loginMutation.mutate({
      data: { username: email, password }, // ✅ fixed: send as "username"
    });
  };

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex w-1/2 relative items-center justify-center overflow-hidden">
        <img
          src={`${import.meta.env.BASE_URL}images/login-bg.png`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="relative z-10 text-center px-10">
          <div className="w-24 h-24 mx-auto mb-6 bg-black/40 rounded-2xl flex items-center justify-center">
            <img
              src={`${import.meta.env.BASE_URL}images/logo-icon.png`}
              className="w-14 h-14"
            />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            NEON<span className="text-primary">FIT</span>
          </h1>
          <p className="text-white/70 max-w-md mx-auto">
            The premium management platform for modern fitness centers.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md glass-panel p-10 rounded-3xl">
          <h2 className="text-2xl font-bold text-white mb-2 text-center">
            Welcome Back
          </h2>
          <p className="text-muted-foreground text-center mb-6">
            Login to your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm text-white/70">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-3 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 p-3 rounded-xl bg-black/40 border border-white/10 text-white"
                  placeholder="Enter email"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-white/70">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3 text-white/40" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 p-3 rounded-xl bg-black/40 border border-white/10 text-white"
                  placeholder="Enter password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full py-3 bg-gradient-to-r from-primary to-blue-500 rounded-xl text-white font-bold flex justify-center items-center gap-2"
            >
              {loginMutation.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <a href="/signup" className="text-primary hover:underline">
              Sign up
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}