"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { destroySession, requireSession } from "@/lib/auth";
import { noteSchema, statusSchema } from "@/lib/validation";

// Zayavka statusini o'zgartirish
export async function updateStatus(_prevState, formData) {
  await requireSession(); // middleware'dan tashqari qo'shimcha tekshiruv

  const parsed = statusSchema.safeParse({
    id: formData.get("id") ?? "",
    status: formData.get("status") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: "Noto'g'ri ma'lumot" };
  }

  try {
    await prisma.lead.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
      select: { id: true },
    });
  } catch (err) {
    console.error("[admin] statusni yangilashda xato:", err);
    return { ok: false, message: "Saqlanmadi. Qaytadan urinib ko'ring." };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/${parsed.data.id}`);

  return { ok: true, message: "Status yangilandi" };
}

// Ichki eslatmani saqlash
export async function updateNote(_prevState, formData) {
  await requireSession();

  const parsed = noteSchema.safeParse({
    id: formData.get("id") ?? "",
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "Noto'g'ri ma'lumot" };
  }

  try {
    await prisma.lead.update({
      where: { id: parsed.data.id },
      data: { note: parsed.data.note || null },
      select: { id: true },
    });
  } catch (err) {
    console.error("[admin] eslatmani saqlashda xato:", err);
    return { ok: false, message: "Saqlanmadi. Qaytadan urinib ko'ring." };
  }

  revalidatePath(`/admin/${parsed.data.id}`);

  return { ok: true, message: "Eslatma saqlandi" };
}

// Chiqish
export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
