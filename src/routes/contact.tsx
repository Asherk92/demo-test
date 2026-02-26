import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod/v4";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const contactSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.email("Please enter a valid email address"),
  phone: z
    .string()
    .refine(
      (val) => !val || /^[+]?[\d\s()-]{7,20}$/.test(val),
      "Please enter a valid phone number"
    ),
  company: z.string(),
  jobTitle: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  message: z.string().max(500, "Message must be under 500 characters"),
});

type ContactFormData = z.infer<typeof contactSchema>;

async function submitContact(data: ContactFormData): Promise<{ id: string }> {
  const response = await fetch("/api/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Submission failed: ${response.status}`);
  }

  return response.json();
}

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  const mutation = useMutation({
    mutationFn: submitContact,
    onSuccess: () => {
      toast.success("Contact saved successfully!");
      form.reset();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const form = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      jobTitle: "",
      street: "",
      city: "",
      state: "",
      zip: "",
      message: "",
    } satisfies ContactFormData,
    onSubmit: ({ value }) => {
      mutation.mutate(value);
    },
    validators: {
      onBlur: contactSchema,
    },
  });

  return (
    <div className="relative min-h-screen bg-background">
      {/* Decorative background texture */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />

      {/* Top bar */}
      <nav className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background/80 px-6 py-3 backdrop-blur-md">
        <Link
          className="text-muted-foreground text-sm transition-colors hover:text-foreground"
          to="/"
        >
          &larr; Back
        </Link>
        <Separator className="!h-4" orientation="vertical" />
        <span className="font-medium text-sm tracking-tight">New Contact</span>
      </nav>

      <main className="relative mx-auto max-w-2xl px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-bold text-3xl tracking-tight">Contact Details</h1>
          <p className="mt-2 text-muted-foreground">
            Capture a new contact's information. Fields marked with{" "}
            <span className="text-destructive">*</span> are required.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div className="space-y-10">
            {/* Personal Info */}
            <section>
              <h2 className="mb-1 font-semibold text-muted-foreground text-xs uppercase tracking-widest">
                Personal
              </h2>
              <Separator className="mb-5" />
              <FieldGroup>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <form.Field name="firstName">
                    {(field) => (
                      <Field
                        data-invalid={
                          field.state.meta.errors.length > 0 ? true : undefined
                        }
                      >
                        <FieldLabel htmlFor={field.name}>
                          First Name <span className="text-destructive">*</span>
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Jane"
                          value={field.state.value}
                        />
                        {field.state.meta.errors.length > 0 && (
                          <FieldError>
                            {field.state.meta.errors
                              .map((e) => e?.message)
                              .join(", ")}
                          </FieldError>
                        )}
                      </Field>
                    )}
                  </form.Field>

                  <form.Field name="lastName">
                    {(field) => (
                      <Field
                        data-invalid={
                          field.state.meta.errors.length > 0 ? true : undefined
                        }
                      >
                        <FieldLabel htmlFor={field.name}>
                          Last Name <span className="text-destructive">*</span>
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Doe"
                          value={field.state.value}
                        />
                        {field.state.meta.errors.length > 0 && (
                          <FieldError>
                            {field.state.meta.errors
                              .map((e) => e?.message)
                              .join(", ")}
                          </FieldError>
                        )}
                      </Field>
                    )}
                  </form.Field>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <form.Field name="email">
                    {(field) => (
                      <Field
                        data-invalid={
                          field.state.meta.errors.length > 0 ? true : undefined
                        }
                      >
                        <FieldLabel htmlFor={field.name}>
                          Email <span className="text-destructive">*</span>
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="jane@example.com"
                          type="email"
                          value={field.state.value}
                        />
                        {field.state.meta.errors.length > 0 && (
                          <FieldError>
                            {field.state.meta.errors
                              .map((e) => e?.message)
                              .join(", ")}
                          </FieldError>
                        )}
                      </Field>
                    )}
                  </form.Field>

                  <form.Field name="phone">
                    {(field) => (
                      <Field
                        data-invalid={
                          field.state.meta.errors.length > 0 ? true : undefined
                        }
                      >
                        <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="+1 (555) 000-0000"
                          type="tel"
                          value={field.state.value}
                        />
                        {field.state.meta.errors.length > 0 && (
                          <FieldError>
                            {field.state.meta.errors
                              .map((e) => e?.message)
                              .join(", ")}
                          </FieldError>
                        )}
                      </Field>
                    )}
                  </form.Field>
                </div>
              </FieldGroup>
            </section>

            {/* Professional Info */}
            <section>
              <h2 className="mb-1 font-semibold text-muted-foreground text-xs uppercase tracking-widest">
                Professional
              </h2>
              <Separator className="mb-5" />
              <FieldGroup>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <form.Field name="company">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Company</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Acme Corp"
                          value={field.state.value}
                        />
                      </Field>
                    )}
                  </form.Field>

                  <form.Field name="jobTitle">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Job Title</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Product Manager"
                          value={field.state.value}
                        />
                      </Field>
                    )}
                  </form.Field>
                </div>
              </FieldGroup>
            </section>

            {/* Address */}
            <section>
              <h2 className="mb-1 font-semibold text-muted-foreground text-xs uppercase tracking-widest">
                Address
              </h2>
              <Separator className="mb-5" />
              <FieldGroup>
                <form.Field name="street">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Street</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="123 Main St"
                        value={field.state.value}
                      />
                    </Field>
                  )}
                </form.Field>

                <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                  <form.Field name="city">
                    {(field) => (
                      <Field className="col-span-2 sm:col-span-2">
                        <FieldLabel htmlFor={field.name}>City</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="San Francisco"
                          value={field.state.value}
                        />
                      </Field>
                    )}
                  </form.Field>

                  <form.Field name="state">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>State</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="CA"
                          value={field.state.value}
                        />
                      </Field>
                    )}
                  </form.Field>

                  <form.Field name="zip">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>ZIP</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="94105"
                          value={field.state.value}
                        />
                      </Field>
                    )}
                  </form.Field>
                </div>
              </FieldGroup>
            </section>

            {/* Notes */}
            <section>
              <h2 className="mb-1 font-semibold text-muted-foreground text-xs uppercase tracking-widest">
                Notes
              </h2>
              <Separator className="mb-5" />
              <form.Field name="message">
                {(field) => (
                  <Field
                    data-invalid={
                      field.state.meta.errors.length > 0 ? true : undefined
                    }
                  >
                    <FieldLabel htmlFor={field.name}>Message</FieldLabel>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Any additional notes about this contact..."
                      rows={4}
                      value={field.state.value}
                    />
                    <div className="flex items-center justify-between">
                      {field.state.meta.errors.length > 0 ? (
                        <FieldError>
                          {field.state.meta.errors
                            .map((e) => e?.message)
                            .join(", ")}
                        </FieldError>
                      ) : (
                        <span />
                      )}
                      <span className="text-muted-foreground text-xs">
                        {field.state.value?.length ?? 0}/500
                      </span>
                    </div>
                  </Field>
                )}
              </form.Field>
            </section>
          </div>

          {/* Actions */}
          <div className="mt-10 flex items-center justify-end gap-3 border-t pt-6">
            <Button
              onClick={() => form.reset()}
              type="button"
              variant="outline"
            >
              Reset
            </Button>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  disabled={isSubmitting || mutation.isPending}
                  type="submit"
                >
                  {mutation.isPending ? "Saving..." : "Save Contact"}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </main>
    </div>
  );
}
