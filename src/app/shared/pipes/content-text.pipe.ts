import { Pipe, PipeTransform } from '@angular/core';
import { contentText } from '../utils/content-markup';

@Pipe({ name: 'contentText' })
export class ContentTextPipe implements PipeTransform {
  transform(value: string): string {
    return contentText(value);
  }
}
