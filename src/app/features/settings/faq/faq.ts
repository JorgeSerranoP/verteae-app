import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-faq',
  templateUrl: './faq.html',
})
export class Faq {
  private readonly router = inject(Router);

  protected readonly openIndex = signal<number | null>(null);

  protected readonly items: readonly FaqItem[] = [
    {
      question: '¿Necesito crear una cuenta?',
      answer:
        'No. Puedes usar Align sin cuenta. La cuenta permite sincronizar tu progreso entre dispositivos.',
    },
    {
      question: '¿Qué ocurre si cambio de móvil?',
      answer: 'Si tienes una cuenta, tu progreso se sincronizará automáticamente.',
    },
    {
      question: '¿Cómo funcionan los recordatorios?',
      answer: 'Puedes elegir los días y la hora desde Ajustes.',
    },
    {
      question: '¿Necesito completar la rutina todos los días?',
      answer: 'No. Align está diseñada para ayudarte a crear constancia sin presión.',
    },
    {
      question: '¿Cómo elimino mis datos?',
      answer:
        'Puedes restablecer tu progreso o eliminar tu cuenta desde Ajustes.',
    },
    {
      question: '¿Funciona sin conexión?',
      answer:
        'Sí. Las rutinas y tu progreso se guardan en tu dispositivo y puedes usarlos sin internet. La sincronización en la nube y el envío de sugerencias requieren conexión.',
    },
  ];

  protected toggle(index: number): void {
    this.openIndex.update((current) => (current === index ? null : index));
  }

  protected isOpen(index: number): boolean {
    return this.openIndex() === index;
  }

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
