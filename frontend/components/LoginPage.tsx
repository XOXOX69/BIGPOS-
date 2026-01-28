import React, { useState, useEffect } from 'react';
import { Employee } from '../../shared/types';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

interface LoginPageProps {
  employees: Employee[];
  onLogin: (employee: Employee) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ employees, onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Validation States
  const [error, setError] = useState(''); // Global form error
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  
  const [isLoading, setIsLoading] = useState(false);

  // Clear errors when switching modes
  useEffect(() => {
    setFieldErrors({});
    setError('');
  }, [isLoginMode]);

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    
    // Username/Email Validation
    if (!username.trim()) {
        errors.username = isLoginMode ? 'Username is required' : 'Email is required';
    } else if (!isLoginMode && !/\S+@\S+\.\S+/.test(username)) {
        errors.username = 'Please enter a valid email address';
    }

    // Password Validation
    if (!password) {
        errors.password = 'Password is required';
    } else if (!isLoginMode && password.length < 4) {
        errors.password = 'Password must be at least 4 characters';
    }

    // Full Name Validation (Signup Only)
    if (!isLoginMode && !fullName.trim()) {
        errors.fullName = 'Full name is required';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>, field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value);
      // Clear error for this field when user types
      if (fieldErrors[field]) {
          setFieldErrors(prev => ({ ...prev, [field]: '' }));
      }
      // Also clear global error when typing
      if (error) {
          setError('');
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    setIsLoading(true);
    setError('');

    // Simulate network delay for better UX feel
    await new Promise(resolve => setTimeout(resolve, 800));

    if (isLoginMode) {
        // --- LOGIN LOGIC ---
        const foundEmployee = employees.find(emp => 
            (emp.username?.toLowerCase() === username.toLowerCase()) ||
            (emp.email?.toLowerCase() === username.toLowerCase())
        );

        if (foundEmployee) {
            // In a real app, you would verify the password against a hash from the database.
            // For this mock, we'll accept a simple password like "1234" or "password".
            if (password === '1234' || password === 'password') {
                onLogin(foundEmployee);
            } else {
                setError('Incorrect password. Please try again.');
            }
        } else {
            setError('No account found with this username.');
        }
    } else {
        // --- SIGNUP LOGIC ---
        const existingEmployee = employees.find(emp => 
            emp.username.toLowerCase() === username.toLowerCase()
        );
        if (existingEmployee) {
            setError('An account with this email already exists.');
        } else {
            // Simulate successful registration
            const newEmployee: Employee = {
                id: `emp-${Date.now()}`,
                name: fullName,
                username: username,
                role: 'cashier',
                pin: password,
            };
            // In a real app, you would save this to the database.
            // For this mock, we'll just log them in.
            onLogin(newEmployee);
        }
    }
    setIsLoading(false);
  };

  // Reusable Input Component
  const InputField = ({ 
      label, 
      type, 
      value, 
      onChange, 
      placeholder, 
      icon: Icon, 
      errorKey, 
      showPasswordToggle = false
  }: {
      label: string,
      type: string,
      value: string,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
      placeholder: string,
      icon: any,
      errorKey: string,
      showPasswordToggle?: boolean
  }) => {
      const hasError = !!fieldErrors[errorKey];
      const [isFocused, setIsFocused] = useState(false);

      return (
        <div className="space-y-2">
            <label className={`text-base font-semibold ml-1 transition-colors duration-200 ${hasError ? 'text-red-500' : isFocused ? 'text-brand-600' : 'text-gray-700'}`}>
                {label}
            </label>
            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Icon className={`h-6 w-6 transition-colors duration-300 ${
                        hasError ? 'text-red-400' : 
                        isFocused ? 'text-brand-600' : 'text-gray-400'
                    }`} />
                </div>
                <input
                    type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
                    value={value}
                    onChange={onChange}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    className={`block w-full pl-12 pr-10 py-4 text-lg bg-white border rounded-xl text-gray-900 placeholder-gray-400 
                        transition-all duration-200 ease-in-out
                        focus:outline-none focus:bg-white
                        ${hasError 
                            ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100 bg-red-50/30' 
                            : 'border-gray-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-gray-300'
                        }
                    `}
                    placeholder={placeholder}
                />
                
                {/* Right side icons (Error indicator or Password toggle) */}
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center gap-2">
                    {hasError && (
                        <AlertCircle className="h-6 w-6 text-red-500 animate-pulse" />
                    )}
                    
                    {showPasswordToggle && (
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer focus:outline-none"
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
                        </button>
                    )}
                </div>
            </div>
            
            {/* Error Message Animation */}
            <div className={`grid transition-all duration-300 ease-in-out ${hasError ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                    <p className="text-sm text-red-500 font-medium ml-1 flex items-center gap-1 mt-1 animate-slide-up">
                        {fieldErrors[errorKey]}
                    </p>
                </div>
            </div>
        </div>
      );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-xl w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px] border border-white/50 transition-all duration-500 ease-in-out">
        
        {/* Left Side: Branding */}
        <div className="md:w-1/2 bg-brand-600 p-16 text-white flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10 transition-transform duration-500 group-hover:translate-y-[-5px]">
            <img 
              src="/logo.png" 
              alt="BIGSTOP" 
              className="h-20 object-contain mb-4"
            />
            <p className="text-brand-100 font-medium text-xl">Simplify & Automate Your Business</p>
          </div>
          
          <div className="relative z-10 space-y-8">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-inner hover:bg-white/15 transition-colors">
                <p className="text-brand-50 font-medium italic leading-relaxed text-lg">
                    "Manage sales, inventory, and employees seamlessly from one platform."
                </p>
            </div>
            
            <div className="flex items-center gap-3 opacity-80 text-base">
              <ShieldCheck className="w-5 h-5" />
              <span>Secure Server Connection</span>
            </div>
          </div>

          {/* Abstract background shapes */}
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-brand-500 rounded-full opacity-40 blur-3xl mix-blend-multiply animate-pulse"></div>
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-brand-400 rounded-full opacity-40 blur-3xl mix-blend-multiply"></div>
        </div>

        {/* Right Side: Login Form */}
        <div className="md:w-1/2 p-10 md:p-16 flex flex-col justify-center bg-white transition-all duration-300 relative">
          <div className="w-full max-w-md mx-auto z-10">
              <div className="mb-10 min-h-[100px]">
                  {/* Keyed elements for fade transition */}
                  <h2 key={isLoginMode ? 'login-title' : 'signup-title'} className="text-4xl font-bold text-gray-900 mb-3 animate-fade-in">
                      {isLoginMode ? 'Welcome Back' : 'Create Account'}
                  </h2>
                  <p key={isLoginMode ? 'login-desc' : 'signup-desc'} className="text-gray-500 text-lg animate-fade-in delay-75">
                      {isLoginMode ? 'Please enter your details to sign in.' : 'Get started with BIGSTOP POS today.'}
                  </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  
                  {/* Conditional Full Name Field for Signup */}
                  <div className={`grid transition-all duration-300 ease-in-out ${!isLoginMode ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                          {!isLoginMode && (
                              <InputField 
                                  label="Full Name"
                                  type="text"
                                  value={fullName}
                                  onChange={handleInputChange(setFullName, 'fullName')}
                                  placeholder="John Doe"
                                  icon={User}
                                  errorKey="fullName"
                              />
                          )}
                      </div>
                  </div>

                  <InputField 
                      label={isLoginMode ? "Username" : "Email Address"}
                      type={isLoginMode ? "text" : "email"}
                      value={username}
                      onChange={handleInputChange(setUsername, 'username')}
                      placeholder={isLoginMode ? "Enter your username" : "you@company.com"}
                      icon={User}
                      errorKey="username"
                  />

                  <div className="space-y-2">
                      <div className="flex justify-between items-center ml-1">
                          {/* We wrap input field in a div to manage layout if needed */}
                      </div>
                      <InputField 
                              label="Password"
                              type="password"
                              value={password}
                              onChange={handleInputChange(setPassword, 'password')}
                              placeholder={isLoginMode ? "Enter your password" : "Create a password"}
                              icon={Lock}
                              errorKey="password"
                              showPasswordToggle={true}
                       />
                      
                      {isLoginMode && (
                        <div className="flex justify-end mt-2 animate-fade-in">
                           <a href="#" className="text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline">Forgot password?</a>
                        </div>
                      )}
                  </div>

                  {error && (
                      <div className="p-4 rounded-lg bg-red-50 border border-red-100 text-red-600 text-base font-medium flex items-center animate-shake">
                          <div className="w-2 h-2 rounded-full bg-red-500 mr-3"></div>
                          {error}
                      </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full flex items-center justify-center gap-3 py-4 px-6 text-lg font-semibold rounded-xl transition-all duration-300 transform group cursor-pointer
                        ${isLoading ? 'bg-brand-400 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700 active:scale-[0.98] hover:shadow-xl hover:shadow-brand-500/20'}
                        text-white`}
                  >
                    {isLoading ? (
                        <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : (
                        <>
                            <span>{isLoginMode ? 'Sign In' : 'Create Account'}</span>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                  </button>
              </form>
              
              {/* Demo User Credentials */}
              {isLoginMode && (
                <div className="mt-6 p-5 bg-gradient-to-r from-brand-50 to-blue-50 rounded-xl border-2 border-brand-200 shadow-sm animate-fade-in">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-brand-700 font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      Demo Account
                    </p>
                    <button
                      type="button"
                      onClick={() => { setUsername('sarah.connor@bigstop.com'); setPassword('1234'); }}
                      className="text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 px-4 py-2 rounded-lg transition-all hover:shadow-md cursor-pointer active:scale-95"
                    >
                      Auto Fill
                    </button>
                  </div>
                  <div className="space-y-1 text-sm bg-white/60 p-3 rounded-lg">
                    <p className="text-gray-700"><span className="font-semibold">Username:</span> sarah.connor@bigstop.com</p>
                    <p className="text-gray-700"><span className="font-semibold">Password:</span> 1234</p>
                  </div>
                </div>
              )}
              
              <div className="mt-6 text-center">
                  <p className="text-gray-500 text-base">
                      {isLoginMode ? "Don't have an account?" : "Already have an account?"}
                      <button 
                          type="button"
                          onClick={() => setIsLoginMode(!isLoginMode)} 
                          className="ml-2 font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
                      >
                          {isLoginMode ? 'Sign Up' : 'Sign In'}
                      </button>
                  </p>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
