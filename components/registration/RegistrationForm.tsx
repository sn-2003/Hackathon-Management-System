"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Plus, X, User, Users, ArrowRight, ArrowLeft, Loader2, CheckCircle, Zap, Star } from "lucide-react"
import { cn } from "@/lib/utils"

const formSchema = z.object({
  registrationType: z.enum(["INDIVIDUAL", "TEAM"], {
    required_error: "Please select a registration type",
  }),
  teamName: z.string().optional(),
  teamMembers: z
    .array(
      z.object({
        email: z.string().email("Invalid email"),
        name: z.string().min(2, "Name too short"),
      }),
    )
    .default([])
    .optional(),
  motivation: z.string().min(10, "Please provide more details about your motivation"),
  skills: z.array(z.string()).min(1, "Select at least one skill"),
  githubUrl: z.string().url("Invalid URL").or(z.literal("")),
  linkedinUrl: z.string().url("Invalid URL").or(z.literal("")),
  tshirtSize: z.string().optional(),
  dietaryRestrictions: z.string().optional(),
  previousHackathons: z.number().min(0).default(0),
  optedForHiring: z.boolean().default(false),
})

type FormValues = z.infer<typeof formSchema>

const T_SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"]
const COMMON_SKILLS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "Java",
  "UI/UX Design",
  "DevOps",
  "Machine Learning",
  "Blockchain",
  "Mobile Development",
  "Data Science",
]

interface RegistrationFormProps {
  hackathonId: number
  maxTeamSize?: number
  minTeamSize?: number
  onSuccess?: (data: any) => void
  onCancel?: () => void
}

export function RegistrationForm({
  hackathonId,
  maxTeamSize = 4,
  minTeamSize = 1,
  onSuccess,
  onCancel,
}: RegistrationFormProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const steps = [
    { id: "type", title: "Registration Type", description: "Choose how you want to participate" },
    { id: "profile", title: "Your Profile", description: "Tell us about yourself and your skills" },
    { id: "review", title: "Review & Submit", description: "Review your information and submit" },
  ]

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any, // Type assertion to handle the resolver type
    defaultValues: {
      registrationType: "INDIVIDUAL",
      teamMembers: [],
      skills: [],
      previousHackathons: 0,
      optedForHiring: false,
      githubUrl: "",
      linkedinUrl: "",
      motivation: "",
    },
  })

  const registrationType = form.watch("registrationType")
  const teamMembers = form.watch("teamMembers") || []
  const selectedSkills = form.watch("skills") || []

  const addTeamMember = () => {
    if (teamMembers.length < maxTeamSize - 1) {
      form.setValue("teamMembers", [...teamMembers, { email: "", name: "" }])
    }
  }

  const removeTeamMember = (index: number) => {
    form.setValue(
      "teamMembers",
      teamMembers.filter((_, i) => i !== index),
    )
  }

  const toggleSkill = (skill: string) => {
    form.setValue(
      "skills",
      selectedSkills.includes(skill) ? selectedSkills.filter((s) => s !== skill) : [...selectedSkills, skill],
    )
  }

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/hackathons/${hackathonId}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()
      if (result.success) {
        toast.success("Registration successful!")
        onSuccess?.(result.data)
      } else {
        throw new Error(result.error || "Registration failed")
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to submit registration")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStepValidation = (step: number) => {
    switch (step) {
      case 0:
        return registrationType === "TEAM"
          ? !!form.getValues("teamName") && teamMembers.length >= minTeamSize - 1
          : true
      case 1:
        return !!form.getValues("motivation") && selectedSkills.length > 0
      default:
        return true
    }
  }

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-playfair font-semibold text-xl">{steps[currentStep].title}</h3>
            <p className="text-sm text-muted-foreground">{steps[currentStep].description}</p>
          </div>
          <Badge variant="outline" className="px-3 py-1">
            Step {currentStep + 1} of {steps.length}
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
          </div>
          <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
        </div>
        <div className="flex items-center gap-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                  index <= currentStep
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground border border-border",
                )}
              >
                {index < currentStep ? <CheckCircle className="h-4 w-4" /> : index + 1}
              </div>
              {index < steps.length - 1 && <div className="w-8 h-px bg-border" />}
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 1: Registration Type */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    How do you want to participate?
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                      className={cn(
                        "p-6 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md",
                        registrationType === "INDIVIDUAL"
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border hover:border-primary/50",
                      )}
                      onClick={() => form.setValue("registrationType", "INDIVIDUAL")}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                          <User className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Individual</h3>
                          <p className="text-sm text-muted-foreground">
                            Participate on your own and get matched with others
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={cn(
                        "p-6 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md",
                        registrationType === "TEAM"
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border hover:border-primary/50",
                      )}
                      onClick={() => form.setValue("registrationType", "TEAM")}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                          <Users className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Team</h3>
                          <p className="text-sm text-muted-foreground">
                            Register with your team ({minTeamSize}-{maxTeamSize} members)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {registrationType === "TEAM" && (
                    <div className="space-y-4 pt-4">
                      <FormField
                        control={form.control}
                        name="teamName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Team Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your team name" {...field} className="h-12" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <FormLabel>Team Members</FormLabel>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addTeamMember}
                            disabled={teamMembers.length >= maxTeamSize - 1}
                            className="h-8"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Member
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {teamMembers.map((_, index) => (
                            <Card key={index} className="p-4">
                              <div className="flex items-end space-x-3">
                                <div className="grid grid-cols-2 gap-3 flex-1">
                                  <FormField
                                    control={form.control}
                                    name={`teamMembers.${index}.name`}
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                          <Input placeholder="Full name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={form.control}
                                    name={`teamMembers.${index}.email`}
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                          <Input type="email" placeholder="Email address" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeTeamMember(index)}
                                  className="h-10 w-10"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </Card>
                          ))}

                          {teamMembers.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                              <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">Add team members to get started</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 2: Profile */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Tell us about yourself
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="motivation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Why do you want to participate? *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Share your motivation, what you hope to learn, and what you want to build..."
                            className="min-h-[120px] resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <FormLabel>Your Skills *</FormLabel>
                    <p className="text-sm text-muted-foreground mb-3">
                      Select the technologies and skills you're proficient in
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {COMMON_SKILLS.map((skill) => (
                        <Button
                          key={skill}
                          type="button"
                          variant={selectedSkills.includes(skill) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleSkill(skill)}
                          className="h-9"
                        >
                          {skill}
                        </Button>
                      ))}
                    </div>
                    {selectedSkills.length > 0 && (
                      <div className="mt-3 p-3 bg-primary/5 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">Selected skills:</p>
                        <div className="flex flex-wrap gap-1">
                          {selectedSkills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    <FormMessage>{form.formState.errors.skills?.message}</FormMessage>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="githubUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GitHub Profile</FormLabel>
                          <FormControl>
                            <Input placeholder="https://github.com/username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="linkedinUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>LinkedIn Profile</FormLabel>
                          <FormControl>
                            <Input placeholder="https://linkedin.com/in/username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="previousHackathons"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Previous Hackathons</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(Number.parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="tshirtSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>T-Shirt Size</FormLabel>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="">Select size</option>
                            {T_SHIRT_SIZES.map((size) => (
                              <option key={size} value={size}>
                                {size}
                              </option>
                            ))}
                          </select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="dietaryRestrictions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dietary Restrictions</FormLabel>
                        <FormControl>
                          <Input placeholder="Any allergies or dietary requirements..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="optedForHiring"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-lg border p-4 bg-accent/5">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="font-medium">I'm interested in job opportunities</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Allow sponsors and recruiters to view your profile and contact you about potential
                            opportunities
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 3: Review */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Review Your Registration
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">Please review your information before submitting</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Registration Type</h4>
                      <div className="p-4 bg-accent/5 rounded-lg border">
                        <div className="flex items-center gap-3">
                          {registrationType === "TEAM" ? (
                            <Users className="h-5 w-5 text-primary" />
                          ) : (
                            <User className="h-5 w-5 text-primary" />
                          )}
                          <div>
                            <p className="font-medium">
                              {registrationType === "TEAM"
                                ? `Team: ${form.getValues("teamName") || "Unnamed Team"}`
                                : "Individual Registration"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {registrationType === "TEAM" ? `${teamMembers.length + 1} members` : "Solo participation"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {registrationType === "TEAM" && teamMembers.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3">Team Members</h4>
                        <div className="space-y-2">
                          {teamMembers.map((member, index) => (
                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                              <div>
                                <p className="font-medium">{member.name}</p>
                                <p className="text-sm text-muted-foreground">{member.email}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="font-medium mb-3">Your Profile</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Motivation</p>
                          <p className="text-sm bg-accent/5 p-3 rounded-lg border">
                            {form.getValues("motivation")?.substring(0, 200)}
                            {form.getValues("motivation")?.length > 200 ? "..." : ""}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-2">Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {selectedSkills.map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Previous Hackathons:</span>{" "}
                            <span className="font-medium">{form.getValues("previousHackathons")}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Open to Jobs:</span>{" "}
                            <span className="font-medium">{form.getValues("optedForHiring") ? "Yes" : "No"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-6">
            <div>
              {currentStep > 0 ? (
                <Button type="button" variant="outline" onClick={prevStep} className="font-medium bg-transparent">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={onCancel} className="font-medium bg-transparent">
                  Cancel
                </Button>
              )}
            </div>

            <div>
              {currentStep < steps.length - 1 ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  disabled={!getStepValidation(currentStep)}
                  className="bg-gradient-primary hover:opacity-90 font-medium"
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-primary hover:opacity-90 font-medium"
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Zap className="mr-2 h-4 w-4" />
                  Submit Registration
                </Button>
              )}
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}
