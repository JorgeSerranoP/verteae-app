import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';

interface Quote {
  text: string;
  author: string;
}

const QUOTES: Quote[] = [
  {
    text: 'Tu cuerpo puede soportar casi cualquier cosa. Es tu mente la que tienes que convencer.',
    author: 'Anónimo',
  },
  {
    text: 'El movimiento es la medicina para crear cambio en la mente, el cuerpo y el espíritu de una persona.',
    author: 'Carol Welch',
  },
  { text: 'Cuida tu cuerpo. Es el único lugar que tienes para vivir.', author: 'Jim Rohn' },
  {
    text: 'La salud no es simplemente la ausencia de enfermedad. Es la presencia de vitalidad.',
    author: 'Anónimo',
  },
  { text: 'No tienes que ser extremo, solo consistente.', author: 'Anónimo' },
  { text: 'Un minuto de movimiento vale más que una hora de indecisión.', author: 'Anónimo' },
  {
    text: 'La postura es la posición desde la cual todo el movimiento comienza.',
    author: 'Ida Rolf',
  },
  {
    text: 'Pequeños pasos en la dirección correcta pueden resultar en el mayor salto de tu vida.',
    author: 'Anónimo',
  },
  { text: 'El cuerpo logra lo que la mente cree.', author: 'Anónimo' },
  {
    text: 'Invertir en ti mismo es la mejor inversión que puedes hacer.',
    author: 'Warren Buffett',
  },
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home-quote-card',
  templateUrl: './quote-card.html',
})
export class HomeQuoteCard {
  private readonly now = signal(new Date());

  protected readonly quote = computed<Quote>(() => {
    const d = this.now();
    const start = new Date(d.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86_400_000);
    return QUOTES[dayOfYear % QUOTES.length]!;
  });
}
