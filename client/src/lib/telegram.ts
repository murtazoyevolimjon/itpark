/**
 * Telegram Bot Service for Markaz CRM
 * Official bot: @crm_olimjonbot
 */
import { createServerSupabaseClient } from './supabase/server';
import { parseStudentCreds, serializeStudentCreds } from './credentials';

const DEFAULT_BOT_USERNAME = 'crm_olimjonbot';

export const getTelegramBotToken = (): string => {
  return process.env.TELEGRAM_BOT_TOKEN || '';
};

export const getTelegramBotUsername = (): string => {
  return process.env.TELEGRAM_BOT_USERNAME || DEFAULT_BOT_USERNAME;
};

/** The center's display name for message footers (the session token does not carry it). */
/** Message bodies are sent with parse_mode=HTML: names and titles typed by users must not become markup. */
export const esc = (value: unknown): string =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function fetchCenterName(supabase: any, centerId: string): Promise<string | undefined> {
  try {
    const { data } = await supabase.from('centers').select('name').eq('id', centerId).maybeSingle();
    return data?.name || undefined;
  } catch {
    return undefined;
  }
}

export interface SendMessageOptions {
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
  reply_markup?: any;
  disable_web_page_preview?: boolean;
}

/**
 * Send an arbitrary message to a Telegram chat ID
 */
export async function sendTelegramMessage(
  chatId: string | number,
  text: string,
  options?: SendMessageOptions
): Promise<{ ok: boolean; result?: any; description?: string }> {
  try {
    const token = getTelegramBotToken();
    if (!token || !chatId) {
      return { ok: false, description: 'Bot token or chatId is missing' };
    }

    const payload: any = {
      chat_id: chatId,
      text,
      parse_mode: options?.parse_mode || 'HTML',
      disable_web_page_preview: options?.disable_web_page_preview ?? true,
    };

    if (options?.reply_markup) {
      payload.reply_markup = options.reply_markup;
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    console.error('Telegram send message error:', error);
    return { ok: false, description: error.message };
  }
}

/** Stores the chat ID on an already loaded student (one write, no extra read) */
async function saveTelegramLink(
  supabase: any,
  student: any,
  chatId: string | number,
  username: string | undefined,
  isParent: boolean
): Promise<{ success: boolean; studentName?: string; message?: string }> {
  const creds = parseStudentCreds(student.passportSeries, student.phone);
  const newChatId = String(chatId);

  const { error } = await supabase
    .from('students')
    .update({
      passportSeries: serializeStudentCreds(
        creds.login,
        creds.password,
        creds.subject || '',
        isParent ? creds.tgChatId : newChatId,
        username ? username.replace('@', '') : creds.tgUser,
        isParent ? newChatId : creds.parentTgChatId
      ),
      updatedAt: new Date().toISOString(),
    })
    .eq('id', student.id);

  if (error) return { success: false, message: error.message };
  return { success: true, studentName: `${student.firstName} ${student.lastName}`.trim() };
}

/**
 * Link a student's Telegram chat ID by student ID
 */
export async function linkStudentTelegram(
  studentId: string,
  chatId: string | number,
  username?: string,
  isParent: boolean = false
): Promise<{ success: boolean; studentName?: string; message?: string }> {
  try {
    const supabase = createServerSupabaseClient();
    const { data: student, error } = await supabase
      .from('students')
      .select('id, firstName, lastName, phone, passportSeries')
      .eq('id', studentId)
      .maybeSingle();

    if (error || !student) {
      return { success: false, message: "O'quvchi topilmadi" };
    }

    return await saveTelegramLink(supabase, student, chatId, username, isParent);
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

/**
 * Link a student or parent by their phone number
 */
export async function linkTelegramByPhone(
  rawPhone: string,
  chatId: string | number,
  username?: string
): Promise<{ success: boolean; studentName?: string; count?: number; message?: string }> {
  try {
    const cleanPhone = rawPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 7) {
      return { success: false, message: "Telefon raqam noto'g'ri" };
    }

    const last9 = cleanPhone.slice(-9); // e.g. 901234567

    const supabase = createServerSupabaseClient();
    // Search in phone, fatherPhone, motherPhone
    const { data: students, error } = await supabase
      .from('students')
      .select('id, firstName, lastName, phone, fatherPhone, motherPhone, passportSeries')
      .eq('status', 'FAOL')
      .or(`phone.ilike.%${last9}%,fatherPhone.ilike.%${last9}%,motherPhone.ilike.%${last9}%`)
      .limit(20);

    if (error || !students || students.length === 0) {
      return { success: false, message: "Bu raqam bo'yicha o'quvchi topilmadi" };
    }

    // One phone can belong to several students (siblings share a parent's number): link them all
    const digits = (v?: string | null) => (v || '').replace(/\D/g, '');
    const results = await Promise.all(students.map((student) => {
      const isParentMatch =
        (digits(student.fatherPhone) !== '' && digits(student.fatherPhone).endsWith(last9)) ||
        (digits(student.motherPhone) !== '' && digits(student.motherPhone).endsWith(last9));
      const isOwnMatch = digits(student.phone) !== '' && digits(student.phone).endsWith(last9);

      return saveTelegramLink(supabase, student, chatId, username, isParentMatch && !isOwnMatch);
    }));
    const linkedNames = results.filter((r) => r.success && r.studentName).map((r) => r.studentName as string);

    if (linkedNames.length === 0) {
      return { success: false, message: 'Ulashda xatolik yuz berdi' };
    }
    return {
      success: true,
      studentName: linkedNames.join(', '),
      count: linkedNames.length,
    };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

/**
 * Send attendance alert to Student and/or Parent
 */
export async function sendAttendanceAlert(params: {
  studentName: string;
  status: 'KELGAN' | 'KECHIKKAN' | 'KELMAGAN';
  date: string;
  groupName: string;
  chatId?: string | number;
  parentChatId?: string | number;
  centerName?: string;
  teacherName?: string;
}) {
  const { studentName, status, date, groupName, chatId, parentChatId, centerName, teacherName } = params;

  let emoji = '✅';
  let title = 'Darsda qatnashdi';
  let desc = `Farzandingiz <b>${esc(studentName)}</b> bugungi darsga o'z vaqtida keldi va faol qatnashdi!`;

  if (status === 'KECHIKKAN') {
    emoji = '⏱';
    title = 'Darsga kechikib keldi';
    desc = `Farzandingiz <b>${esc(studentName)}</b> bugungi darsga kechikib keldi. Iltimos, darslarga o'z vaqtida qatnashishni nazorat qiling.`;
  } else if (status === 'KELMAGAN') {
    emoji = '🚨';
    title = 'DIQQAT: Darsga kelmadi!';
    desc = `Hurmatli ota-ona! Farzandingiz <b>${esc(studentName)}</b> bugungi darsga <b>qatnashmadi</b>. Agar sababli bo'lsa, markaz ma'muriyatiga xabar berishingizni so'raymiz.`;
  }

  const message = `
${emoji} <b>DAVOMAT BILDIRISHNOMASI</b>

📌 <b>Holat:</b> ${title}
👤 <b>O'quvchi:</b> ${esc(studentName)}
📚 <b>Guruh:</b> ${esc(groupName)}
📅 <b>Sana:</b> ${esc(date)}
${teacherName ? `👨‍🏫 <b>Ustoz:</b> ${esc(teacherName)}\n` : ''}${centerName ? `🏢 <b>Markaz:</b> ${esc(centerName)}\n` : ''}
${desc}
`.trim();

  const targets = [chatId, parentChatId].filter(Boolean);
  return Promise.all(targets.map((id) => sendTelegramMessage(id!, message)));
}

/**
 * Send payment receipt alert to Student and/or Parent
 */
export async function sendPaymentAlert(params: {
  studentName: string;
  amount: number;
  courseName: string;
  receiptNumber: string;
  date: string;
  chatId?: string | number;
  parentChatId?: string | number;
  centerName?: string;
  method?: string;
}) {
  const { studentName, amount, courseName, receiptNumber, date, chatId, parentChatId, centerName, method } = params;

  const formattedSum = amount.toLocaleString('uz-UZ');
  const message = `
🧾 <b>TO'LOV QABUL QILINDI</b>

Hurmatli <b>${esc(studentName)}</b>!
Sizning kurs uchun to'lovingiz tizimda muvaffaqiyatli qayd etildi.

💰 <b>To'langan summa:</b> ${formattedSum} so'm
📚 <b>Kurs yo'nalishi:</b> ${esc(courseName)}
🔢 <b>Kvitansiya raqami:</b> <code>${esc(receiptNumber)}</code>
📅 <b>Sana:</b> ${esc(date)}
${method ? `💳 <b>To'lov usuli:</b> ${esc(method)}\n` : ''}${centerName ? `🏢 <b>O'quv markaz:</b> ${esc(centerName)}\n` : ''}
<i>To'lovingiz uchun tashakkur!</i>
`.trim();

  const targets = [chatId, parentChatId].filter(Boolean);
  return Promise.all(targets.map((id) => sendTelegramMessage(id!, message)));
}

/**
 * Send debt / monthly fee reminder
 */
export async function sendDebtReminder(params: {
  studentName: string;
  debtAmount: number;
  courseName: string;
  dueDate: string;
  chatId?: string | number;
  parentChatId?: string | number;
  centerName?: string;
}) {
  const { studentName, debtAmount, courseName, dueDate, chatId, parentChatId, centerName } = params;

  const formattedSum = debtAmount.toLocaleString('uz-UZ');
  const message = `
💳 <b>OYLIK TO'LOV ESLATMASI</b>

Hurmatli <b>${esc(studentName)}</b>!
<b>"${esc(courseName)}"</b> kursi bo'yicha to'lov muddati yaqinlashmoqda.

⚠️ <b>To'lanishi kerak:</b> ${formattedSum} so'm
📅 <b>Muddati:</b> ${esc(dueDate)}
${centerName ? `🏢 <b>Markaz:</b> ${esc(centerName)}\n` : ''}
<i>Darslarda uzilishlar bo'lmasligi uchun to'lovni o'z vaqtida amalga oshirishingizni so'raymiz.</i>
`.trim();

  const targets = [chatId, parentChatId].filter(Boolean);
  return Promise.all(targets.map((id) => sendTelegramMessage(id!, message)));
}
