import { Component, inject, OnInit } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private meta = inject(Meta);
  private title = inject(Title);

  ngOnInit(){
    //Titulo
    this.title.setTitle('Cátedra Gaitera');

    //Tags
    this.meta.addTags([
      { name: 'autor', content: 'Eduardo Torres' },
      { name: 'creator', content: 'Eduardo Torres' },
      { name: 'description', content: 'Bienvenido a Cátedra Gaitera, el sitio oficial de la gaita nos vuelve a unir.' },
      { name: 'keywords', content: 'gaita, música tradicional, cultura, eventos, eduardo torres, eduardo, torres, catedra gaitera, cátedra gaitera, catedra, cátedra, gaitera, la gaita nos vuelve a unir, gaita zuliana, musica, música, tradicional' },
      { name: 'author', content: 'Cátedra Gaitera' },
      { property: 'og:title', content: 'Cátedra Gaitera - Inicio' },
      { property: 'og:description', content: 'Bienvenido a Cátedra Gaitera, el sitio oficial de la gaita nos vuelve a unir' },
      { property: 'og:image', content: 'https://catedragaitera.com/assets/img/logo.jpg' },
      { property: 'og:url', content: 'https://catedragaitera.com' }
    ])
  }
}
