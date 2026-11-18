<template>
    <span>  
        
        <template v-if="1">
            <template v-if="/^(textarea|text)$/.test(cur_field.type)">
                <field-text :refresh="cur_refresh" :field="cur_field" :parent="parent_sub"></field-text>
            </template>
            <field-select v-else-if="/^(select|select_from_table|select_values)$/.test(cur_field.type)"
                :field="cur_field"
                :parent="parent_sub"
                :name_parent_field="field.name"
                :form="form"
                :refresh="cur_refresh"
            />
            <field-checkbox v-else-if="/^(checkbox|switch)$/.test(cur_field.type)" :field="cur_field" :parent="parent_sub" />
        </template>
        <template v-if="cur_field.after_html">
            {{cur_field.after_html}}
        </template>
        <div class="saved" v-show="view_saved" style="position: relative; top: 0px;">
            <v-icon size="small" color="green" >fa fa-save</v-icon>
        </div>
        <div class="errors">
            <div v-for="(e,idx) in errors" :key="'error'+idx">{{e}}</div>
        </div>

    </span>
</template>
<script>
import { bus } from '../../../main';
let go_save=0;
export default {
    name:'change_in_slide',
    props:["form","field","name","cur_id","values","refresh","plain"],

    computed:{
        value_for_parent(){
            return '1_to_m:'+this.field.name+':'+this.name+':'+this.cur_id
        },
        id_for_saved(){
            return '1_to_m_'+this.field.name+'_'+this.name+'_'+this.cur_id
        }
    },
    created(){
        this.update_cur_value();
        bus.$on(
            '1_to_m:change_in_slide:'+this.field.name+':'+this.name+':'+this.cur_id,
            data=>{

                if(data.errors)
                    this.errors=data.errors

                if(data.save_ok){ // показываем сообщение, что сохранено
                    this.errors=[];
                    this.view_saved=true;
                    setTimeout(()=>{this.view_saved=false},500)
                }

            }
        )
    },
    watch:{
        refresh(){            
            this.update_cur_value();
        }
    },
    data:function(){
        return {
            cur_field:{
                value:''
            },
            errors:[],
            cur_refresh:0,
            view_saved:false,
            suppress_save:false,
        }
    },
    methods:{
        update_cur_value(){ // если обновили через форму 1_to_m, то без этого не подтягивается
            let cur_field={};
            for(let f of this.field.fields)
                if(f.name == this.name){
                    
                    for(let k in f){
                        this.cur_field[k]=f[k];
                    }
                    
                    this.cur_field.value=this.values[this.name];

                }
            // plain — инлайн в таблице (view_type inline_params): подпись колонки
            // уже есть, поэтому лейбл инпута прячем, а подсказку уводим в placeholder.
            if (this.plain) {
                this.cur_field.placeholder = this.cur_field.placeholder || this.cur_field.description || '';
                this.cur_field.description = '';
            }
            this.cur_refresh++;
            this.suppress_save=true;
            this.$nextTick(()=>{this.suppress_save=false});
        },
        parent_sub(obj){
            if(this.suppress_save) return;
            let value=obj.value
            if(obj.error) return;
            
            if(/^(checkbox|switch)$/.test(this.type)){
                value=value?1:0;
            }
            this.cur_field.value=value;
            go_save++;
            setTimeout(
              ()=>{
                    go_save--;
                    if(go_save==0){
                        this.emitSaveField1ToM({
                            field:this.field.name,
                            subfield:this.name,
                            id:this.cur_id,
                            value:value
                        })
                  }
              },
              400 // интервал сохранения
            );
          
        }
    }
}
</script>
<style scoped>
    .errors {color: red;}
    :deep(.v-select), :deep(.v-autocomplete) {display: inline-block; min-width: 200px; vertical-align: top;}
</style>