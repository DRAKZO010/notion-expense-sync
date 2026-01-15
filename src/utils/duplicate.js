exports.isDuplicate = async (prisma, userId, merchant, amount, date) => {
  const start = new Date(date);
  start.setDate(start.getDate() - 1);
  const end = new Date(date);
  end.setDate(end.getDate() + 1);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);

  const existing = await prisma.transaction.findFirst({
    where: {
      userId,
      merchant: { contains: merchant, mode: "insensitive" },
      amount,
      date: { gte: cutoff, gte: start, lte: end }
    }
  });
  return !!existing;
};
