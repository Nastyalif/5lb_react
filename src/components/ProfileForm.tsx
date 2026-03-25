import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Підрахунок кількості слів у тексті (для обмеження біографії 100 словами).
const wordCount = (text: string) => {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
};

// Схема валідації для полів форми.
// react-hook-form використовує її через zodResolver, щоб показувати помилки одразу в UI.
const profileSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(1, "Нікнейм обов'язковий")
    .refine((v) => !/\s/.test(v), "Нікнейм не повинен містити пробілів"),
  biography: z
    .string()
    .trim()
    .min(1, "Біографія обов'язкова")
    .refine((v) => wordCount(v) <= 100, "Біографія має бути до 100 слів"),
  website: z
    .string()
    .trim()
    .min(1, "Веб-сайт обов'язковий")
    .url("Некоректний URL (приклад: https://example.com)"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileForm() {
  // Зберігаємо дані після Submit (щоб можна було показати результат).
  const [submitted, setSubmitted] = useState<ProfileFormValues | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<ProfileFormValues>({
    // Підключаємо zod-схему до react-hook-form.
    // `mode: "onChange"` потрібен, щоб `isValid` оновлювався під час вводу,
    // і кнопка Submit коректно блокувалась/розблоковувалась.
    resolver: zodResolver(profileSchema),
    mode: "onChange",
    defaultValues: {
      nickname: "",
      biography: "",
      website: "",
    },
  });

  // Спостерігаємо за біографією, щоб показувати лічильник слів в реальному часі.
  const biography = watch("biography");
  const words = useMemo(() => wordCount(biography), [biography]);

  const onSubmit = (data: ProfileFormValues) => {
    setSubmitted(data);
  };

  const nicknameErrorId = "nickname-error";
  const biographyErrorId = "biography-error";
  const websiteErrorId = "website-error";

  return (
    <section className="form" aria-label="Форма профілю користувача">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="nickname">Нікнейм</label>
          <input
            id="nickname"
            type="text"
            autoComplete="nickname"
            placeholder="Напр.: user123"
            aria-invalid={errors.nickname ? "true" : "false"}
            aria-describedby={
              errors.nickname ? nicknameErrorId : undefined
            }
            {...register("nickname")}
          />
          {errors.nickname && (
            <p id={nicknameErrorId} className="error" role="alert">
              {errors.nickname.message}
            </p>
          )}
        </div>

        <div className="field">
          <div className="helpRow">
            <label htmlFor="biography">Біографія</label>
            <span aria-label="Лічильник слів" title="Кількість слів">
              {words}/100
            </span>
          </div>
          <textarea
            id="biography"
            rows={5}
            placeholder="Коротко розкажіть про себе (до 100 слів)"
            aria-invalid={errors.biography ? "true" : "false"}
            aria-describedby={
              errors.biography ? biographyErrorId : undefined
            }
            {...register("biography")}
          />
          {errors.biography && (
            <p id={biographyErrorId} className="error" role="alert">
              {errors.biography.message}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="website">Веб-сайт</label>
          <input
            id="website"
            type="url"
            autoComplete="url"
            placeholder="https://example.com"
            aria-invalid={errors.website ? "true" : "false"}
            aria-describedby={errors.website ? websiteErrorId : undefined}
            {...register("website")}
          />
          {errors.website && (
            <p id={websiteErrorId} className="error" role="alert">
              {errors.website.message}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={!isValid}>
            Submit
          </button>
        </div>

        {submitted && (
          <div className="result" aria-label="Результат подання форми" role="status">
            <div className="result__title">Дані відправлено:</div>
            <pre className="result__pre">{JSON.stringify(submitted, null, 2)}</pre>
          </div>
        )}
      </form>
    </section>
  );
}

