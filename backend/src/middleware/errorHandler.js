export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  // Zod validasiya xətaları
  if (err?.name === 'ZodError') {
    const firstIssue = err.issues?.[0];
    return res.status(400).json({
      message: firstIssue?.message || 'Daxil edilən məlumatlar düzgün deyil.',
      errors: err.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  // Prisma xətaları
  if (err?.code === 'P2002') {
    return res.status(409).json({
      message: 'Bu məlumat artıq sistemdə mövcuddur.',
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      message: 'Axtarılan qeyd tapılmadı.',
    });
  }

  if (err?.code === 'P2003') {
    return res.status(400).json({
      message: 'Bu qeyd digər məlumatlarla (məs. sifarişlərlə) əlaqəli olduğu üçün silinə bilməz.',
    });
  }

  console.error('Server xətası:', err);
  return res.status(500).json({
    message: 'Serverdə gözlənilməz xəta baş verdi.',
  });
};
