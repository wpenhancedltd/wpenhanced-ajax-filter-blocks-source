import React, { useState } from 'react'
import { Card } from '@/common/components/card'
import { Tabs } from '@/common/components/tabs'
import { GridSection } from '@/common/components/grid-section'
import { SaveSettingsFieldset } from '@/common/fieldsets/save-settings-fieldset'

import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset'
import { RadioFieldset } from '@/common/fieldsets/radio-fieldset'
import { ToggleFieldset } from '@/common/fieldsets/toggle-fieldset'
import { SelectFieldset } from '@/common/fieldsets/select-fieldset'
import { InputFieldset } from '@/common/fieldsets/input-fieldset'
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset'
import { SortableListFieldset } from '@/common/fieldsets/sortable-list-fieldset'
import { UploadFieldset } from '@/common/fieldsets/upload-fieldset'
import { TextareaFieldset } from '@/common/fieldsets/textarea-fieldset'
import { ColorFieldset } from '@/common/fieldsets/color-fieldset'
import { SliderFieldset } from '@/common/fieldsets/slider-fieldset'
import { LicenseFieldset } from '@/common/fieldsets/license-fieldset'
import { TaxonomySelectFieldset } from '@/common/fieldsets/taxonomy-select-fieldset'
import { PostTypeSelectFieldset } from '@/common/fieldsets/post-type-select-fieldset'

import { Divider } from '@/common/components/divider'

export function DummyFields() {
  const [toggle, setToggle] = useState(false)
  const [checkbox, setCheckbox] = useState(false)
  const [radio, setRadio] = useState('option1')
  const [select, setSelect] = useState('option1')
  const [tabs, setTabs] = useState('tab1')
  const tabOptions = [
    { name: 'Tab 1', value: 'tab1', current: tabs === 'tab1' },
    { name: 'Tab 2', value: 'tab2', current: tabs === 'tab2' },
  ]
  const [sortable, setSortable] = useState(['Item 1', 'Item 2', 'Item 3'])
  const [image, setImage] = useState(null)
  const [imageRadio, setImageRadio] = useState('img1')
  const [input, setInput] = useState('')
  const [textarea, setTextarea] = useState('')
  const [rgbaColor, setRgbaColor] = useState({ r: 255, g: 0, b: 0, a: 1 })
  const [uploadFile, setUploadFile] = useState(null)
  const [slider, setSlider] = useState(50)
  const [number, setNumber] = useState(1)
  const [password, setPassword] = useState('')
  const [licenseKey, setLicenseKey] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedPost, setSelectedPost] = useState('')

  return (
    <GridSection columns={1}>
      {/* Taxonomy select here */}
      <TaxonomySelectFieldset
        label="Product Category"
        description="Choose a category."
        taxonomy="category"
        value={selectedCategory}
        onChange={setSelectedCategory}
        help="Search and select a category."
      />

      {/* Post Type select here */}
      <PostTypeSelectFieldset
        label="Layouts"
        description="Choose a post from the 'products' post type."
        postType="product"
        value={selectedPost}
        onChange={setSelectedPost}
        help="Search and select a post."
      />

      {/* Select */}
        <SelectFieldset
          id="example-select"
          label="Select"
          description="This will be visible to clients on the project."
          help="This setting allows you to choose an option from a dropdown.<br />You can select one of the available options."
          options={[
            { label: 'Active', value: 'active' },
            { label: 'Paused', value: 'paused' },
            { label: 'Delayed', value: 'delayed' },
            { label: 'Canceled', value: 'canceled' }
          ]}
        />

        <Divider />

      {/* Checkbox Group (Normal) */}
        <CheckboxFieldset
        id="example-checkbox-normal"
          label="Discoverability (Normal)"
          description="Decide where your events can be found across the web."
          help="This will be visible to clients on the project."
          options={[
            { label: 'Allow embedding', value: 'allow_embedding', description: 'Let others embed your event.' },
            { label: 'Do NOT allow embedding', value: 'not_allow', description: 'Prevent embedding.' }
          ]}
          value="allow_embedding, not_allow"
          type="normal"
        />

      {/* Checkbox Group (List) */}
        <CheckboxFieldset
          id="example-checkbox-list"
          label="Discoverability (List)"
          description="Decide where your events can be found across the web."
          help="This will be visible to clients on the project."
          options={[
            { label: 'Allow embedding', value: 'allow_embedding', description: 'Let others embed your event.' },
            { label: 'Do NOT allow embedding', value: 'not_allow', description: 'Prevent embedding.' }
          ]}
          type="list"
          cols={1}
        />

      {/* Checkbox Group (Button) */}
        <CheckboxFieldset
          id="example-checkbox-button"
          label="Discoverability (Button)"
          description="Decide where your events can be found across the web."
          help="This will be visible to clients on the project."
          options={[
            { label: 'Allow embedding', value: 'sallow_embedding' },
            { label: 'Do NOT allow embedding', value: 'snot_allow' }
          ]}
          type="button"
          cols={3}
        />

      {/* Radio (Normal) */}
        <RadioFieldset
          id="example-radio-normal"
          label="Radio (Normal)"
          description="Choose one of the options below."
          help="This is a normal radio group."
          options={[
            { label: 'Option 1', value: 'option1', description: 'First option description.' },
            { label: 'Option 2', value: 'option2', description: 'Second option description.' }
          ]}
          value="option1"
          type="normal"
        />

      {/* Radio (List) */}
        <RadioFieldset
          id="example-radio-list"
          label="Radio (List)"
          description="Choose one of the options below."
          help="This is a list-style radio group."
          options={[
            { label: 'Option 1', value: 'option1', description: 'First option description.' },
            { label: 'Option 2', value: 'option2', description: 'Second option description.' }
          ]}
          type="list"
          cols={1}
        />

      {/* Radio (Button) */}
        <RadioFieldset
          id="example-radio-button"
          label="Radio (Button)"
          description="Choose one of the options below."
          help="This is a button-style radio group."
          options={[
            { label: 'Option 1', value: 'option1' },
            { label: 'Option 2', value: 'option2' }
          ]}
          type="button"
          cols={6}
        />

      {/* Toggle */}
        <ToggleFieldset
          label="Toggle"
        />

      {/* Button (with ButtonFieldset) */}
        <ButtonFieldset
          label="Button"
          description="This is a button using the ButtonFieldset component."
          id="example-button"
          action={() => alert('Button clicked!')}
          // url="https://diviengine.com"
          // target="_blank"
        >
          Click Me
        </ButtonFieldset>

      {/* Sortable List */}
        <SortableListFieldset
          label="Sortable List"
          description="A static sortable list styled like the checkbox list."
          options={[
            { label: 'Active', value: 'active' },
            { label: 'Paused', value: 'paused' },
            { label: 'Delayed', value: 'delayed' },
            { label: 'Canceled', value: 'canceled' }
          ]}
        />

      {/* Upload Fieldset */}
        <UploadFieldset
          id="example-upload"
          label="Upload File"
          description="Upload an image or PDF file. Click or drag to upload."
          help="You can upload an image (JPG, PNG, GIF) or a PDF file. A preview will be shown for images, and a PDF icon for PDFs."
          value={uploadFile}
          onChange={setUploadFile}
        />

      {/* Image Radio */}
        <RadioFieldset
          id="example-radio-image"
          label="Image Radio"
          description="Choose one of the images below."
          help="This is an image radio group."
          options={[
            { label: 'Single', value: 'img1', image: 'http://localhost/divi-form-builder/wp-content/uploads/2025/03/single-1.jpg' },
            { label: 'Album', value: 'img2', image: 'http://localhost/divi-form-builder/wp-content/uploads/2025/03/album-1.jpg' }
          ]}
          value={imageRadio}
          onChange={setImageRadio}
          type="image"
          cols={7}
        />

      {/* Input */}
        <InputFieldset
          id="example-input"
          label="Input"
          description="This is a simple text input field."
          value={input}
          onChange={setInput}
          type="url"
          placeholder=""
        />

      {/* Textarea */}
        <TextareaFieldset
          id="example-textarea"
          label="Textarea"
          description="This is a textarea field."
          value={textarea}
          onChange={setTextarea}
          rows={4}
          placeholder="Type your text here..."
        />

      {/* Color Picker */}
        <ColorFieldset
          id="example-color"
          label="Color Picker"
          description="Pick a color with opacity."
          value={rgbaColor}
          onChange={setRgbaColor}
        />

      {/* Slider */}
        <SliderFieldset
          id="example-slider"
          label="Slider"
          description="A slider using Radix UI."
          value={slider}
          onChange={setSlider}
          min={0}
          max={1000}
          step={10}
          unit="px" // Optional unit
        />

      {/* License */}
        <LicenseFieldset
          value={licenseKey}
          onChange={setLicenseKey}
        />

        
      <SaveSettingsFieldset />

    </GridSection>
  )
}

export default DummyFields;