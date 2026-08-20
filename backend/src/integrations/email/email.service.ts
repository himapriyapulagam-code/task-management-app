import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import axios from 'axios';

export interface TaskEmailPayload {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  dueDate?: Date | string | null;
  location?: string | null;
  attachmentUrl?: string | null;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly resendApiKey: string;
  private readonly fromAddress: string;

  constructor(private readonly configService: ConfigService) {
    this.resendApiKey = this.configService.get<string>('RESEND_API_KEY') || '';
    this.fromAddress =
      this.configService.get<string>('EMAIL_FROM') || 'TaskMaster <notifications@taskmaster.app>';

    this.initializeTransporter();
  }

  private initializeTransporter() {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = this.configService.get<number>('SMTP_PORT') || 587;
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: this.configService.get<string>('SMTP_SECURE') === 'true',
        auth: { user, pass },
      });
      this.logger.log(`SMTP Email transporter configured for host: ${host}`);
    } else if (this.resendApiKey) {
      this.logger.log('Resend API key configured for email delivery.');
    } else {
      this.logger.warn(
        'Neither RESEND_API_KEY nor SMTP credentials provided. Emails will be logged to console / simulated.',
      );
    }
  }

  async sendTaskCreatedEmail(
    toEmail: string,
    userName: string,
    task: TaskEmailPayload,
  ): Promise<boolean> {
    const subject = `[Task Created] "${task.title}" has been added to your dashboard`;
    const formattedDate = task.dueDate
      ? new Date(task.dueDate).toLocaleDateString('en-US', {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : 'No due date set';

    const priorityColors: Record<string, string> = {
      LOW: '#10B981',
      MEDIUM: '#3B82F6',
      HIGH: '#F59E0B',
      URGENT: '#EF4444',
    };
    const badgeColor = priorityColors[task.priority] || '#3B82F6';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 32px 24px; color: #ffffff; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
          .header p { margin: 8px 0 0 0; opacity: 0.9; font-size: 14px; }
          .content { padding: 28px 24px; }
          .card { background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; padding: 20px; margin: 20px 0; }
          .badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; color: #ffffff; }
          .field { margin-bottom: 12px; }
          .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: 600; }
          .value { font-size: 15px; color: #0f172a; margin-top: 2px; }
          .footer { text-align: center; padding: 20px 24px; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Task Master Notification</h1>
            <p>New Task Created Successfully</p>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>You have created a new task in your TaskMaster dashboard. Here are the details:</p>
            
            <div class="card">
              <div class="field">
                <div class="label">Task Title</div>
                <div class="value" style="font-size: 18px; font-weight: 700; color: #1e1b4b;">${task.title}</div>
              </div>
              
              ${
                task.description
                  ? `<div class="field">
                      <div class="label">Description</div>
                      <div class="value">${task.description}</div>
                    </div>`
                  : ''
              }

              <div style="display: flex; gap: 16px; margin-top: 16px;">
                <div class="field" style="margin-right: 24px;">
                  <div class="label">Priority</div>
                  <div style="margin-top: 4px;">
                    <span class="badge" style="background-color: ${badgeColor};">${task.priority}</span>
                  </div>
                </div>
                <div class="field">
                  <div class="label">Due Date</div>
                  <div class="value">📅 ${formattedDate}</div>
                </div>
              </div>

              ${
                task.location
                  ? `<div class="field" style="margin-top: 8px;">
                      <div class="label">Location</div>
                      <div class="value">📍 ${task.location}</div>
                    </div>`
                  : ''
              }
            </div>

            <p style="margin-top: 20px; font-size: 14px; color: #475569;">
              Stay organized and check off your tasks on time!
            </p>
          </div>
          <div class="footer">
            <p>TaskMaster • Intelligent Task Management System</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.dispatchEmail(toEmail, subject, htmlContent);
  }

  async sendTaskCompletedEmail(
    toEmail: string,
    userName: string,
    task: TaskEmailPayload,
  ): Promise<boolean> {
    const subject = `🎉 Task Completed: "${task.title}"`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .header { background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 32px 24px; color: #ffffff; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
          .content { padding: 28px 24px; }
          .card { background: #ecfdf5; border-radius: 8px; border: 1px solid #a7f3d0; padding: 20px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px 24px; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Great Job, ${userName}!</h1>
            <p style="margin: 6px 0 0 0; opacity: 0.95;">Task Marked as Completed</p>
          </div>
          <div class="content">
            <p>Congratulations! You just finished the following task:</p>
            <div class="card">
              <h2 style="margin: 0 0 8px 0; color: #065f46; font-size: 18px;">✅ ${task.title}</h2>
              ${task.description ? `<p style="margin: 0; color: #047857; font-size: 14px;">${task.description}</p>` : ''}
              ${task.location ? `<p style="margin: 8px 0 0 0; color: #065f46; font-size: 13px;">📍 Location: ${task.location}</p>` : ''}
            </div>
            <p style="font-size: 14px; color: #475569;">Keep the momentum going! Head back to your dashboard to tackle the next challenge.</p>
          </div>
          <div class="footer">
            <p>TaskMaster • Intelligent Task Management System</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.dispatchEmail(toEmail, subject, htmlContent);
  }

  private async dispatchEmail(to: string, subject: string, html: string): Promise<boolean> {
    // 1. Try Resend API if key is available
    if (this.resendApiKey) {
      try {
        await axios.post(
          'https://api.resend.com/emails',
          {
            from: this.fromAddress,
            to: [to],
            subject,
            html,
          },
          {
            headers: {
              Authorization: `Bearer ${this.resendApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 6000,
          },
        );
        this.logger.log(`Email dispatched via Resend to ${to} (Subject: ${subject})`);
        return true;
      } catch (error: any) {
        this.logger.error(`Resend API dispatch failed: ${error.response?.data?.message || error.message}`);
      }
    }

    // 2. Try SMTP Transporter
    if (this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from: this.fromAddress,
          to,
          subject,
          html,
        });
        this.logger.log(`Email dispatched via SMTP to ${to} (MessageId: ${info.messageId})`);
        return true;
      } catch (error: any) {
        this.logger.error(`SMTP delivery failed: ${error.message}`);
      }
    }

    // 3. Fallback: Log email details cleanly to console
    this.logger.log(`
==================================================
📬 [EMAIL SIMULATION]
To: ${to}
From: ${this.fromAddress}
Subject: ${subject}
==================================================
    `);

    return true;
  }
}
