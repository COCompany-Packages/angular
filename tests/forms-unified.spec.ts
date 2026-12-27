import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  CoAutocomplete,
  CoCheckbox,
  CoCheckboxGroup,
  CoColorPicker,
  CoDatePicker,
  CoInput,
  CoInputChips,
  CoRadioGroup,
  CoSelect,
  CoSlider,
  CoTextarea,
  CoToggle,
  provideTemporalDateAdapter,
  type CoAutocompleteOption,
  type CoCheckboxOption,
  type CoRadioOption,
} from '@co-company/angular/forms';
import type { SelectOptionsData, TemporalRangeValue } from '@co-company/angular';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

const ROLE_OPTIONS: readonly SelectOptionsData<string>[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
];

const AC_OPTIONS: readonly CoAutocompleteOption<string>[] = [
  { value: 'us-east', label: 'US East' },
  { value: 'sa-east', label: 'SA East' },
];

const RADIO_OPTIONS: readonly CoRadioOption<string>[] = [
  { value: 'dev', label: 'Dev' },
  { value: 'prod', label: 'Prod' },
];

const CBG_OPTIONS: readonly CoCheckboxOption<string>[] = [
  { value: 'read', label: 'Read' },
  { value: 'write', label: 'Write' },
];

@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FormsModule,
    FormField,
    CoInput,
    CoSelect,
    CoAutocomplete,
    CoTextarea,
    CoInputChips,
    CoColorPicker,
    CoDatePicker,
    CoSlider,
    CoRadioGroup,
    CoToggle,
    CoCheckbox,
    CoCheckboxGroup,
  ],
  template: `
    <!-- Mode 1: [control] -->
    <co-input class="m1-input" label="M1 Input" [control]="cInput" (valueChange)="m1Events.push($event)" />
    <co-toggle class="m1-toggle" label="M1 Toggle" [control]="cToggle" (checkedChange)="m1ToggleEvents.push($event)" />
    <co-checkbox class="m1-check" label="M1 Check" [control]="cCheck" (checkedChange)="m1CheckEvents.push($event)" />

    <!-- Mode 2: formControlName + [formControl] -->
    <form [formGroup]="fg">
      <co-input class="m2-input" label="M2 Input" formControlName="text" />
      <co-select class="m2-select" label="M2 Select" [options]="roleOpts" formControlName="role" />
      <co-autocomplete class="m2-ac" label="M2 AC" [options]="acOpts" formControlName="region" />
      <co-textarea class="m2-ta" label="M2 TA" formControlName="notes" />
      <co-input-chips class="m2-chips" label="M2 Chips" formControlName="tags" />
      <co-color-picker class="m2-color" label="M2 Color" formControlName="hex" />
      <co-date-picker class="m2-date" label="M2 Date" type="date:single" formControlName="date" />
      <co-date-picker class="m2-range" label="M2 Range" type="date:range" formControlName="range" />
      <co-date-picker class="m2-time" label="M2 Time" type="time" formControlName="time" />
      <co-slider class="m2-slider" label="M2 Slider" formControlName="level" />
      <co-radio-group class="m2-radio" label="M2 Radio" [options]="radioOpts" formControlName="env" />
      <co-toggle class="m2-toggle" label="M2 Toggle" formControlName="notify" />
      <co-checkbox class="m2-check" label="M2 Check" formControlName="agree" />
      <co-checkbox-group class="m2-cbg" label="M2 CBG" [options]="cbgOpts" formControlName="perms" />
    </form>

    <!-- Mode 3: [(ngModel)] -->
    <co-input class="m3-input" label="M3 Input" [(ngModel)]="ngText" />
    <co-checkbox class="m3-check" label="M3 Check" [(ngModel)]="ngCheck" />
    <co-slider class="m3-slider" label="M3 Slider" [(ngModel)]="ngSlider" />

    <!-- Mode 4: Standalone [(value)] / [(checked)] -->
    <co-input class="m4-input" label="M4 Input" [(value)]="saText" [required]="true" />
    <co-textarea class="m4-ta" label="M4 TA" [(value)]="saTextarea" />
    <co-radio-group class="m4-radio" label="M4 Radio" [options]="radioOpts" variant="cards" [(value)]="saRadio" />
    <co-checkbox-group class="m4-cbg" label="M4 CBG" [options]="cbgOpts" [(value)]="saCbg" />
    <co-toggle class="m4-toggle" label="M4 Toggle" [(checked)]="saToggle" />
    <co-checkbox class="m4-check" label="M4 Check" [(checked)]="saCheck" />
    <co-slider class="m4-slider" label="M4 Slider" [(value)]="saSlider" />
    <co-color-picker class="m4-color" label="M4 Color" [(value)]="saColor" />

    <!-- Mode 5: Signal Forms [formField] -->
    <co-input class="m5-input" label="M5 Input" [formField]="sf.email" />
    <co-textarea class="m5-ta" label="M5 TA" [formField]="sf.bio" />
    <co-slider class="m5-slider" label="M5 Slider" [formField]="sf.score" />
    <co-color-picker class="m5-color" label="M5 Color" [formField]="sf.brand" />
    <co-radio-group class="m5-radio" label="M5 Radio" [options]="radioOpts" variant="cards" [formField]="sf.env" />
    <co-checkbox-group class="m5-cbg" label="M5 CBG" [options]="cbgOpts" [formField]="sf.perms" />
    <co-toggle class="m5-toggle" label="M5 Toggle" [formField]="sf.active" />
    <co-checkbox class="m5-check" label="M5 Check" [formField]="sf.accepted" />
    <co-date-picker class="m5-date" label="M5 Date" type="date:single" [formField]="sf.when" />
    <co-select class="m5-select" label="M5 Select" [options]="roleOpts" [formField]="sf.role" />
    <co-autocomplete class="m5-ac" label="M5 AC" [options]="acOpts" [formField]="sf.region" />
    <co-input-chips class="m5-chips" label="M5 Chips" [formField]="sf.tags" />
  `,
})
class AllModesFormHost {
  readonly roleOpts = ROLE_OPTIONS;
  readonly acOpts = AC_OPTIONS;
  readonly radioOpts = RADIO_OPTIONS;
  readonly cbgOpts = CBG_OPTIONS;

  readonly m1Events: unknown[] = [];
  readonly m1ToggleEvents: boolean[] = [];
  readonly m1CheckEvents: boolean[] = [];

  readonly cInput = new FormControl<string | null>('', [Validators.required]);
  readonly cToggle = new FormControl<boolean>(false, { nonNullable: true });
  readonly cCheck = new FormControl<boolean>(false, { nonNullable: true });

  readonly fg = new FormGroup({
    text: new FormControl<string | null>('Initial', [Validators.required]),
    role: new FormControl<string | null>('admin', [Validators.required]),
    region: new FormControl<string | null>('sa-east'),
    notes: new FormControl<string | null>('Notes'),
    tags: new FormControl<readonly string[]>(['ng']),
    hex: new FormControl<string>('#1652CC', { nonNullable: true }),
    date: new FormControl<Temporal.PlainDateTime | null>(
      Temporal.PlainDateTime.from('2026-12-26T10:00:00'),
    ),
    range: new FormControl<TemporalRangeValue | null>({
      start: Temporal.PlainDateTime.from('2026-12-26T00:00:00'),
      end: Temporal.PlainDateTime.from('2026-12-30T00:00:00'),
    }),
    time: new FormControl<Temporal.PlainDateTime | null>(
      Temporal.PlainDateTime.from('2026-12-26T14:30:00'),
    ),
    level: new FormControl<number>(50, { nonNullable: true }),
    env: new FormControl<string | null>('dev'),
    notify: new FormControl<boolean>(true, { nonNullable: true }),
    agree: new FormControl<boolean>(true, { nonNullable: true }),
    perms: new FormControl<readonly string[]>(['read'], { nonNullable: true }),
  });

  ngText: string | null = 'NgModelVal';
  ngCheck = true;
  ngSlider = 30;

  readonly saText = signal<string | number | null>('Standalone');
  readonly saTextarea = signal<string | null>('Body');
  readonly saRadio = signal<string | null>('dev');
  readonly saCbg = signal<readonly string[]>(['read']);
  readonly saToggle = signal<boolean>(false);
  readonly saCheck = signal<boolean>(false);
  readonly saSlider = signal<number>(25);
  readonly saColor = signal<string>('#1652CC');

  readonly sfModel = signal({
    email: 'dev@cocompany.com' as string | number | null,
    bio: 'Signal Forms bio' as string | null,
    score: 70,
    brand: '#7C3AED',
    env: 'prod' as string | null,
    perms: ['write'] as readonly string[],
    active: true,
    accepted: false,
    when: Temporal.PlainDateTime.from('2026-12-26T09:00:00') as
      | Temporal.PlainDateTime
      | TemporalRangeValue
      | null,
    role: 'editor' as string | readonly string[] | null,
    region: 'us-east' as string | null,
    tags: ['signals'] as readonly string[],
  });

  readonly sf = form(this.sfModel, (path) => {
    required(path.email, { message: 'Email requerido en Signal Forms' });
  });
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CoInput],
  template: `
    <form [formGroup]="fg">
      <co-input label="Conflict" [control]="otherCtrl" formControlName="name" />
    </form>
  `,
})
class ConflictingModesHost {
  readonly otherCtrl = new FormControl('');
  readonly fg = new FormGroup({ name: new FormControl('') });
}

describe('@co-company/angular/forms — Unified 5-Mode Form Suite (including Signal Forms)', () => {
  it('supports all 12 form components across [control], formControlName, [(ngModel)], standalone [(value)]/[(checked)], and Signal Forms [formField]', async () => {
    TestBed.configureTestingModule({
      imports: [AllModesFormHost],
      providers: [provideTemporalDateAdapter()],
    });

    const fixture = TestBed.createComponent(AllModesFormHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    // Mode 1: Programmatic setValue & reset NEVER emit valueChange; user input emits ONCE without duplicates
    host.cInput.setValue('Programmatic');
    fixture.detectChanges();
    expect(host.m1Events).toHaveLength(0);
    expect((el.querySelector('.m1-input input') as HTMLInputElement).value).toBe('Programmatic');

    const m1InputEl = el.querySelector('.m1-input input') as HTMLInputElement;
    m1InputEl.value = 'UserTyped';
    m1InputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.cInput.value).toBe('UserTyped');
    expect(host.m1Events).toEqual(['UserTyped']);

    // Duplicate same value does NOT emit again
    m1InputEl.dispatchEvent(new Event('input'));
    expect(host.m1Events).toEqual(['UserTyped']);

    // Programmatic reset clears value without emitting valueChange
    host.cInput.reset();
    fixture.detectChanges();
    expect(m1InputEl.value).toBe('');
    expect(host.m1Events).toEqual(['UserTyped']);

    // Disabled synchronization
    host.cInput.disable();
    fixture.detectChanges();
    expect(m1InputEl.disabled).toBe(true);
    host.cInput.enable();
    fixture.detectChanges();
    expect(m1InputEl.disabled).toBe(false);

    // Mode 2: Reactive FormGroup (formControlName) updates & errors
    const m2InputEl = el.querySelector('.m2-input input') as HTMLInputElement;
    expect(m2InputEl.value).toBe('Initial');
    m2InputEl.value = '';
    m2InputEl.dispatchEvent(new Event('input'));
    m2InputEl.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.fg.controls.text.invalid).toBe(true);
    expect(el.querySelector('.m2-input mat-error')?.textContent).toContain('required');

    // Mode 3: [(ngModel)] two-way binding
    const m3InputEl = el.querySelector('.m3-input input') as HTMLInputElement;
    expect(m3InputEl.value).toBe('NgModelVal');
    m3InputEl.value = 'UpdatedNgModel';
    m3InputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.ngText).toBe('UpdatedNgModel');

    // Mode 4: Standalone [(value)] and [(checked)]
    const m4InputEl = el.querySelector('.m4-input input') as HTMLInputElement;
    expect(m4InputEl.value).toBe('Standalone');
    m4InputEl.value = 'EditedStandalone';
    m4InputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.saText()).toBe('EditedStandalone');

    const m4CardBtn = el.querySelectorAll('.m4-radio .co-radio-card')[1] as HTMLButtonElement;
    m4CardBtn.click();
    fixture.detectChanges();
    expect(host.saRadio()).toBe('prod');

    const m4SliderEl = el.querySelector('.m4-slider input[type="range"]') as HTMLInputElement;
    m4SliderEl.value = '80';
    m4SliderEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.saSlider()).toBe(80);

    // Mode 5: Signal Forms [formField] — two-way value sync, touched, and validation errors!
    const m5InputEl = el.querySelector('.m5-input input') as HTMLInputElement;
    expect(m5InputEl.value).toBe('dev@cocompany.com');

    m5InputEl.value = '';
    m5InputEl.dispatchEvent(new Event('input'));
    m5InputEl.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.sfModel().email).toBe('');
    expect(host.sf.email().touched()).toBe(true);
    expect(host.sf.email().invalid()).toBe(true);
    expect(el.querySelector('.m5-input mat-error')?.textContent).toContain(
      'Email requerido en Signal Forms',
    );

    const m5SliderEl = el.querySelector('.m5-slider input[type="range"]') as HTMLInputElement;
    expect(m5SliderEl.value).toBe('70');
    m5SliderEl.value = '95';
    m5SliderEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.sfModel().score).toBe(95);

    const m5CbgBtn = el.querySelector('.m5-cbg .co-cbg-item') as HTMLButtonElement;
    m5CbgBtn.click();
    fixture.detectChanges();
    expect(host.sfModel().perms).toContain('read');

    fixture.destroy();
  });

  it('throws a clear development error when combining incompatible binding modes ([control] + formControlName)', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const fixture = TestBed.createComponent(ConflictingModesHost);
      expect(() => fixture.detectChanges()).toThrow(/CoFormControl conflict/i);
    } finally {
      spy.mockRestore();
    }
  });
});
