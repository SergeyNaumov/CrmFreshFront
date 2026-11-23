<template>
    <div>
        <div v-if="field.before_html" v-html="field.before_html"></div>
        <div class="read_only" v-if="field.read_only">
            <v-text-field
              :label="field.description"
              disabled
              v-model="value"
              :rounded="$theme.rounded"
              hide-details
            />
        </div>
        <template v-else>
            <div class="dt-row">
                <v-menu
                    v-model="menu_date"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                >
                    <template v-slot:activator="{ props }">
                        <v-text-field
                            v-model="date_show"
                            label="Дата: ДД.ММ.ГГГГ"
                            prepend-icon="event"
                            readonly
                            v-bind="props"
                            class="dt-date"
                            hide-details
                        />
                    </template>
                    <v-date-picker color="primary" :first-day-of-week="1" locale="ru-Ru" :model-value="$toDate(date)" @update:model-value="date=$toIso($event); set_value(); menu_date=false"/>
                </v-menu>

                <v-menu
                    v-model="menu_time"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                >
                    <template v-slot:activator="{ props }">
                        <v-text-field
                            v-model="time"
                            label="Время: ЧЧ:ММ"
                            prepend-icon="schedule"
                            v-bind="props"
                            @update:model-value="fix_time"
                            class="dt-time"
                            hide-details
                        />
                    </template>
                    <v-time-picker format="24hr" color="primary" :model-value="timePickerValue" @update:model-value="setTimeFromPicker($event); menu_time=false"/>
                </v-menu>
            </div>
            <div class="dt-links">
                  <small v-show="need_empty"><a href="#" @click.prevent="clear()">очистить</a></small>
                <small><a href="" @click.prevent="set_now()">текущая дата и время</a></small>
            </div>
        </template>
        <div v-if="field.add_description" class="add_description">{{field.add_description}}</div>
        <div class="err" v-if="field.error_message" v-html="field.error_message"/>
        <div class="warn" v-if="field.warning_message" v-html="field.warning_message"/>
        <div v-if="field.after_html" v-html="field.after_html"></div>
    </div>
</template>
<script>
import { bus } from '../../main'
import { field_update } from './field_functions'
import { fieldWidthStyle } from './field_style'

export default {
    props:['form','field','refresh','parent'], // ,'calc_values'
    created(){
      this.field.value=String(this.field.value||'').replace(/^(\d{2})\.(\d{2})\.(\d{4})/,'$3-$2-$1').replace(/\s\s+/,' ').replace(/(\d{2}:\d{2})(:\d{2})?/,'$1')
      if(!/[1-9]/.test(this.field.value)){
        this.value=''
      }
      this.old_value=this.field.value

      this._field_update=(new_data)=>{field_update(new_data,this)};

      if(!this.parent){
        bus.$on('field-update:'+this.field.name,this._field_update )
      }

      if(this.field.value){
        if(this.field.read_only){
          if(this.field.value)
            this.value=this.field.value
          else
            this.value='не указано'
        }
        else{
          let arr=this.field.value.replace(/\s\s+/g,' ').split(' ')

          if(arr.length==2){
            this.date=arr[0];
            this.time=arr[1];
            this.value=this.field.value;
          }
        }

      }
      else{
        this.date='', this.time='', this.value='';
      }
      this.fix_time()
      this.set_need_empty()
    },
    beforeUnmount(){
      if(!this.parent){
        bus.$off('field-update:'+this.field.name,this._field_update)
      }
    },
    data:function(){
        return {
            old_value:'',
            value:'',
            date: '',
            time: '',
            menu_date: false,
            menu_time: false,
            need_empty:false
        }
    },
    computed:{
      field_style(){
        return fieldWidthStyle(this.field,'190px')
      },
      field_style_time(){
        return fieldWidthStyle(this.field,'180px')
      },
      date_show(){
        if(this.date)
          return this.date.split('-').reverse().join('.')
        return ''
      },
      timePickerValue(){
        // v-time-picker ожидает 'ЧЧ:ММ' (без секунд)
        return /^\d{2}:\d{2}$/.test(this.time) ? this.time : null
      }
    },
    methods:{
      fix_time(){
        if(!/[1-9]/.test(this.date)){
          this.date='', this.time=''
        }
        let time=this.time
        // '22:5332222'.replace(/[^\d]/g,'').replace(/^(\d{1,4}).*$/,'$1').replace(/^(\d{2})(.*)$/,'$1:$2')
        time=String(time||'').replace(/[^\d]/g,'').replace(/^(\d{1,4}).*$/,'$1').replace(/^(\d{2})(.*)$/,'$1:$2')
        time=time.replace(/^[3-9]/,'2').replace(/^2[4-9]/,'23').replace(/:[6-9]/,':5')
        this.time=time
        this.set_value()
      },
      setTimeFromPicker(v){
        this.time=v||''
        this.set_value()
        this.set_need_empty()
      },
      set_value(){
        this.set_need_empty();

        this.value=(this.date+' '+this.time).trim();
        let field=this.field;
        field.value=this.value
        //console.log(`"${this.old_value}" => "${this.value}"`)
        if(this.value != this.old_value && !(!/[1-9]/.test(this.value) && !/[1-9]/.test(this.old_value)) ){

            if(this.parent){
              this.parent(this.value)
            }
            else{
              this.emitChange(field);
            }
            this.old_value=this.value
        }
      },
      clear(){
        this.date=''; this.time=''; this.set_value();
        this.need_empty=false
      },
      set_need_empty:function(){

        if(this.field.not_clear)
          return false;
        this.need_empty=this.field.value?true:false
      },
      set_now(){
        let d=new Date();
        let values = [ d.getDate(), d.getMonth() + 1, d.getHours(), d.getMinutes(), d.getSeconds() ];
        for( let id in values ) {
          values[ id ] = values[ id ].toString().replace( /^([0-9])$/, '0$1' );
        }
        this.date=d.getFullYear()+'-'+values[ 1 ]+'-'+values[ 0 ];
        this.time=values[2]+':'+values[3]
        this.set_value()
        if(!this.field.not_clear)
          this.need_empty=true
      }
    }
}
</script>
<style scoped>
  .dt-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
  .dt-row .v-input { flex: 0 0 auto; }
  .dt-date { width: 250px; max-width: 100%; }
  .dt-time { width: 190px; max-width: 100%; }
  .dt-links { margin-top: 4px; display: flex; gap: 16px; }
  .read_only {margin-top: 10px;}
  .v-date-picker-header {font-size: 16px;}
</style>
